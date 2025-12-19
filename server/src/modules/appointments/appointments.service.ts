import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentStatus } from '../../common/enums/appointment-status.enum';
import { NotFoundException } from '../../common/exceptions/not-found.exception';
import { UsersService } from '../users/users.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    private readonly usersService: UsersService,
  ) {}

  async create(
    createAppointmentDto: CreateAppointmentDto,
    patientId: string,
  ): Promise<Appointment> {
    const doctor = await this.usersService.findOne(
      createAppointmentDto.doctorId,
    );

    if (doctor.role !== 'doctor') {
      throw new BadRequestException('The specified user is not a doctor');
    }

    const appointmentDateTime = new Date(
      `${createAppointmentDto.appointmentDate}T${createAppointmentDto.appointmentTime}`,
    );

    if (appointmentDateTime < new Date()) {
      throw new BadRequestException(
        'Appointment date and time must be in the future',
      );
    }

    // Check for conflicting appointments
    const conflictingAppointment = await this.appointmentRepository.findOne({
      where: {
        doctorId: createAppointmentDto.doctorId,
        appointmentDate: appointmentDateTime,
        status: AppointmentStatus.PENDING,
      },
    });

    if (conflictingAppointment) {
      throw new BadRequestException(
        'Doctor already has an appointment at this time',
      );
    }

    const appointment = this.appointmentRepository.create({
      ...createAppointmentDto,
      patientId,
      appointmentDate: appointmentDateTime,
    });

    return this.appointmentRepository.save(appointment);
  }

  async findAll(
    page = 1,
    limit = 10,
    filters?: {
      patientId?: string;
      doctorId?: string;
      status?: AppointmentStatus;
      startDate?: Date;
      endDate?: Date;
    },
  ): Promise<[Appointment[], number]> {
    const skip = (page - 1) * limit;
    const queryBuilder =
      this.appointmentRepository.createQueryBuilder('appointment');

    queryBuilder
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.doctor', 'doctor');

    if (filters?.patientId) {
      queryBuilder.where('appointment.patientId = :patientId', {
        patientId: filters.patientId,
      });
    }

    if (filters?.doctorId) {
      queryBuilder.andWhere('appointment.doctorId = :doctorId', {
        doctorId: filters.doctorId,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('appointment.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.startDate) {
      queryBuilder.andWhere('appointment.appointmentDate >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters?.endDate) {
      queryBuilder.andWhere('appointment.appointmentDate <= :endDate', {
        endDate: filters.endDate,
      });
    }

    return queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('appointment.appointmentDate', 'DESC')
      .getManyAndCount();
  }

  async findOne(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['patient', 'doctor'],
    });

    if (!appointment) {
      throw new NotFoundException('Appointment', id);
    }

    return appointment;
  }

  async update(
    id: string,
    updateAppointmentDto: UpdateAppointmentDto,
    userId: string,
    userRole: string,
  ): Promise<Appointment> {
    const appointment = await this.findOne(id);

    // Check permissions
    if (
      userRole !== 'admin' &&
      userRole !== 'doctor' &&
      appointment.patientId !== userId
    ) {
      throw new BadRequestException(
        'You do not have permission to update this appointment',
      );
    }

    if (
      updateAppointmentDto.appointmentDate ||
      updateAppointmentDto.appointmentTime
    ) {
      const appointmentDate = updateAppointmentDto.appointmentDate
        ? new Date(updateAppointmentDto.appointmentDate)
        : appointment.appointmentDate;

      const appointmentTime = updateAppointmentDto.appointmentTime
        ? updateAppointmentDto.appointmentTime
        : appointment.appointmentTime;

      const newDateTime = new Date(
        `${appointmentDate.toISOString().split('T')[0]}T${appointmentTime}`,
      );

      if (newDateTime < new Date()) {
        throw new BadRequestException(
          'Appointment date and time must be in the future',
        );
      }

      // Check for conflicts if time changed
      const conflictingAppointment = await this.appointmentRepository.findOne({
        where: {
          doctorId: appointment.doctorId,
          appointmentDate: newDateTime,
          status: AppointmentStatus.PENDING,
        },
      });

      if (conflictingAppointment && conflictingAppointment.id !== id) {
        throw new BadRequestException(
          'Doctor already has an appointment at this time',
        );
      }

      appointment.appointmentDate = newDateTime;
      appointment.appointmentTime = appointmentTime;
    }

    if (updateAppointmentDto.status) {
      appointment.status = updateAppointmentDto.status;
    }

    if (updateAppointmentDto.reason !== undefined) {
      appointment.reason = updateAppointmentDto.reason;
    }

    if (updateAppointmentDto.notes !== undefined) {
      appointment.notes = updateAppointmentDto.notes;
    }

    if (updateAppointmentDto.diagnosis !== undefined) {
      appointment.diagnosis = updateAppointmentDto.diagnosis;
    }

    return this.appointmentRepository.save(appointment);
  }

  async remove(id: string, userId: string, userRole: string): Promise<void> {
    const appointment = await this.findOne(id);

    if (userRole !== 'admin' && appointment.patientId !== userId) {
      throw new BadRequestException(
        'You do not have permission to cancel this appointment',
      );
    }

    appointment.status = AppointmentStatus.CANCELLED;
    await this.appointmentRepository.save(appointment);
  }

  async getUpcomingAppointments(userId: string, userRole: string) {
    const now = new Date();
    const queryBuilder =
      this.appointmentRepository.createQueryBuilder('appointment');

    queryBuilder
      .leftJoinAndSelect('appointment.patient', 'patient')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .where('appointment.appointmentDate >= :now', { now })
      .andWhere('appointment.status != :cancelled', {
        cancelled: AppointmentStatus.CANCELLED,
      });

    if (userRole === 'patient') {
      queryBuilder.andWhere('appointment.patientId = :userId', { userId });
    } else if (userRole === 'doctor') {
      queryBuilder.andWhere('appointment.doctorId = :userId', { userId });
    }

    return queryBuilder.orderBy('appointment.appointmentDate', 'ASC').getMany();
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PrescriptionStatus } from '../../common/enums/prescription-status.enum';
import { NotFoundException } from '../../common/exceptions/not-found.exception';
import { UsersService } from '../users/users.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { Prescription } from './entities/prescription.entity';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectRepository(Prescription)
    private readonly prescriptionRepository: Repository<Prescription>,
    private readonly usersService: UsersService,
  ) {}

  async create(
    createPrescriptionDto: CreatePrescriptionDto,
    doctorId: string,
  ): Promise<Prescription> {
    const patient = await this.usersService.findOne(
      createPrescriptionDto.patientId,
    );

    if (patient.role !== 'patient') {
      throw new BadRequestException(
        'Prescriptions can only be issued to patients',
      );
    }

    const prescription = this.prescriptionRepository.create({
      ...createPrescriptionDto,
      doctorId,
      startDate: createPrescriptionDto.startDate
        ? new Date(createPrescriptionDto.startDate)
        : new Date(),
      endDate: createPrescriptionDto.endDate
        ? new Date(createPrescriptionDto.endDate)
        : undefined,
    });

    return this.prescriptionRepository.save(prescription);
  }

  async findAll(
    page = 1,
    limit = 10,
    filters?: {
      patientId?: string;
      doctorId?: string;
      status?: PrescriptionStatus;
    },
  ): Promise<[Prescription[], number]> {
    const skip = (page - 1) * limit;
    const queryBuilder =
      this.prescriptionRepository.createQueryBuilder('prescription');

    queryBuilder
      .leftJoinAndSelect('prescription.patient', 'patient')
      .leftJoinAndSelect('prescription.doctor', 'doctor');

    if (filters?.patientId) {
      queryBuilder.where('prescription.patientId = :patientId', {
        patientId: filters.patientId,
      });
    }

    if (filters?.doctorId) {
      queryBuilder.andWhere('prescription.doctorId = :doctorId', {
        doctorId: filters.doctorId,
      });
    }

    if (filters?.status) {
      queryBuilder.andWhere('prescription.status = :status', {
        status: filters.status,
      });
    }

    return queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('prescription.createdAt', 'DESC')
      .getManyAndCount();
  }

  async findOne(id: string): Promise<Prescription> {
    const prescription = await this.prescriptionRepository.findOne({
      where: { id },
      relations: ['patient', 'doctor'],
    });

    if (!prescription) {
      throw new NotFoundException('Prescription', id);
    }

    return prescription;
  }

  async update(
    id: string,
    updatePrescriptionDto: UpdatePrescriptionDto,
    userId: string,
    userRole: string,
  ): Promise<Prescription> {
    const prescription = await this.findOne(id);

    // Only doctors who created it or admins can update
    if (userRole !== 'admin' && prescription.doctorId !== userId) {
      throw new BadRequestException(
        'You do not have permission to update this prescription',
      );
    }

    if (updatePrescriptionDto.startDate) {
      prescription.startDate = new Date(updatePrescriptionDto.startDate);
    }

    if (updatePrescriptionDto.endDate) {
      prescription.endDate = new Date(updatePrescriptionDto.endDate);
    }

    Object.assign(prescription, {
      ...updatePrescriptionDto,
      startDate: updatePrescriptionDto.startDate
        ? new Date(updatePrescriptionDto.startDate)
        : prescription.startDate,
      endDate: updatePrescriptionDto.endDate
        ? new Date(updatePrescriptionDto.endDate)
        : prescription.endDate,
    });

    return this.prescriptionRepository.save(prescription);
  }

  async remove(id: string, userId: string, userRole: string): Promise<void> {
    const prescription = await this.findOne(id);

    if (userRole !== 'admin' && prescription.doctorId !== userId) {
      throw new BadRequestException(
        'You do not have permission to delete this prescription',
      );
    }

    prescription.status = PrescriptionStatus.CANCELLED;
    await this.prescriptionRepository.save(prescription);
  }

  async getPatientPrescriptions(patientId: string) {
    return this.prescriptionRepository.find({
      where: { patientId },
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }

  async getActivePrescriptions(patientId: string) {
    return this.prescriptionRepository.find({
      where: {
        patientId,
        status: PrescriptionStatus.ACTIVE,
      },
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '../../common/exceptions/not-found.exception';
import { UsersService } from '../users/users.service';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { MedicalRecord } from './entities/medical-record.entity';

@Injectable()
export class MedicalRecordsService {
  constructor(
    @InjectRepository(MedicalRecord)
    private readonly medicalRecordRepository: Repository<MedicalRecord>,
    private readonly usersService: UsersService,
  ) {}

  async create(
    createMedicalRecordDto: CreateMedicalRecordDto,
    doctorId: string,
  ): Promise<MedicalRecord> {
    const patient = await this.usersService.findOne(
      createMedicalRecordDto.patientId,
    );

    if (patient.role !== 'patient') {
      throw new BadRequestException(
        'Medical records can only be created for patients',
      );
    }

    const medicalRecord = this.medicalRecordRepository.create({
      ...createMedicalRecordDto,
      doctorId,
    });

    return this.medicalRecordRepository.save(medicalRecord);
  }

  async findAll(
    page = 1,
    limit = 10,
    filters?: {
      patientId?: string;
      doctorId?: string;
    },
  ): Promise<[MedicalRecord[], number]> {
    const skip = (page - 1) * limit;
    const queryBuilder =
      this.medicalRecordRepository.createQueryBuilder('medicalRecord');

    queryBuilder
      .leftJoinAndSelect('medicalRecord.patient', 'patient')
      .leftJoinAndSelect('medicalRecord.doctor', 'doctor');

    if (filters?.patientId) {
      queryBuilder.where('medicalRecord.patientId = :patientId', {
        patientId: filters.patientId,
      });
    }

    if (filters?.doctorId) {
      queryBuilder.andWhere('medicalRecord.doctorId = :doctorId', {
        doctorId: filters.doctorId,
      });
    }

    return queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('medicalRecord.createdAt', 'DESC')
      .getManyAndCount();
  }

  async findOne(id: string): Promise<MedicalRecord> {
    const medicalRecord = await this.medicalRecordRepository.findOne({
      where: { id },
      relations: ['patient', 'doctor'],
    });

    if (!medicalRecord) {
      throw new NotFoundException('Medical Record', id);
    }

    return medicalRecord;
  }

  async update(
    id: string,
    updateMedicalRecordDto: UpdateMedicalRecordDto,
    userId: string,
    userRole: string,
  ): Promise<MedicalRecord> {
    const medicalRecord = await this.findOne(id);

    // Only doctors who created it or admins can update
    if (userRole !== 'admin' && medicalRecord.doctorId !== userId) {
      throw new BadRequestException(
        'You do not have permission to update this medical record',
      );
    }

    Object.assign(medicalRecord, updateMedicalRecordDto);

    return this.medicalRecordRepository.save(medicalRecord);
  }

  async remove(id: string, userId: string, userRole: string): Promise<void> {
    const medicalRecord = await this.findOne(id);

    if (userRole !== 'admin' && medicalRecord.doctorId !== userId) {
      throw new BadRequestException(
        'You do not have permission to delete this medical record',
      );
    }

    await this.medicalRecordRepository.remove(medicalRecord);
  }

  async getPatientRecords(patientId: string) {
    return this.medicalRecordRepository.find({
      where: { patientId },
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }
}

import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { UsersService } from '../users/users.service';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionsService } from './prescriptions.service';

describe('PrescriptionsService', () => {
  let service: PrescriptionsService;
  let _repository: Repository<Prescription>;
  let _usersService: UsersService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
    find: jest.fn(),
  };

  const mockUsersService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrescriptionsService,
        {
          provide: getRepositoryToken(Prescription),
          useValue: mockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<PrescriptionsService>(PrescriptionsService);
    _repository = module.get<Repository<Prescription>>(
      getRepositoryToken(Prescription),
    );
    _usersService = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a prescription successfully', async () => {
      const createPrescriptionDto = {
        patientId: 'patient-id',
        medicationName: 'Paracetamol',
        dosage: '500mg',
        instructions: 'Take twice daily',
        quantity: 30,
      };

      const doctorId = 'doctor-id';
      const mockPatient = {
        id: 'patient-id',
        role: UserRole.PATIENT,
      };

      mockUsersService.findOne.mockResolvedValue(mockPatient);
      mockRepository.create.mockReturnValue({
        ...createPrescriptionDto,
        doctorId,
      });
      mockRepository.save.mockResolvedValue({
        id: '1',
        ...createPrescriptionDto,
        doctorId,
      });

      const result = await service.create(createPrescriptionDto, doctorId);

      expect(result).toBeDefined();
      expect(mockUsersService.findOne).toHaveBeenCalledWith(
        createPrescriptionDto.patientId,
      );
    });

    it('should throw BadRequestException if patient is not a patient', async () => {
      const createPrescriptionDto = {
        patientId: 'not-patient-id',
        medicationName: 'Paracetamol',
        dosage: '500mg',
        instructions: 'Take twice daily',
        quantity: 30,
      };

      const doctorId = 'doctor-id';
      const mockUser = {
        id: 'not-patient-id',
        role: UserRole.DOCTOR,
      };

      mockUsersService.findOne.mockResolvedValue(mockUser);

      await expect(
        service.create(createPrescriptionDto, doctorId),
      ).rejects.toThrow(BadRequestException);
    });
  });
});

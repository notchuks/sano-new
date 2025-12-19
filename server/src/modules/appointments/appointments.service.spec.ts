import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { UsersService } from '../users/users.service';
import { AppointmentsService } from './appointments.service';
import { Appointment } from './entities/appointment.entity';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let _repository: Repository<Appointment>;
  let _usersService: UsersService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
    remove: jest.fn(),
  };

  const mockUsersService = {
    findOne: jest.fn(),
    findByEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: getRepositoryToken(Appointment),
          useValue: mockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
    _repository = module.get<Repository<Appointment>>(
      getRepositoryToken(Appointment),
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
    it('should create an appointment successfully', async () => {
      const createAppointmentDto = {
        doctorId: 'doctor-id',
        appointmentDate: '2025-12-25',
        appointmentTime: '14:30',
        reason: 'Checkup',
      };

      const patientId = 'patient-id';
      const mockDoctor = {
        id: 'doctor-id',
        role: UserRole.DOCTOR,
      };

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);

      mockUsersService.findOne.mockResolvedValue(mockDoctor);
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue({
        ...createAppointmentDto,
        patientId,
      });
      mockRepository.save.mockResolvedValue({
        id: '1',
        ...createAppointmentDto,
        patientId,
      });

      const result = await service.create(createAppointmentDto, patientId);

      expect(result).toBeDefined();
      expect(mockUsersService.findOne).toHaveBeenCalledWith(
        createAppointmentDto.doctorId,
      );
    });

    it('should throw BadRequestException if doctor is not a doctor', async () => {
      const createAppointmentDto = {
        doctorId: 'not-doctor-id',
        appointmentDate: '2025-12-25',
        appointmentTime: '14:30',
      };

      const patientId = 'patient-id';
      const mockUser = {
        id: 'not-doctor-id',
        role: UserRole.PATIENT,
      };

      mockUsersService.findOne.mockResolvedValue(mockUser);

      await expect(
        service.create(createAppointmentDto, patientId),
      ).rejects.toThrow(BadRequestException);
    });
  });
});

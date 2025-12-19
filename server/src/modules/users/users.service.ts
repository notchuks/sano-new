import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { UserRole } from '../../common/enums/user-role.enum';
import { BadRequestException } from '../../common/exceptions/bad-request.exception';
import { NotFoundException as CustomNotFoundException } from '../../common/exceptions/not-found.exception';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    if (
      createUserDto.role === UserRole.DOCTOR &&
      (!createUserDto.specialization || !createUserDto.licenseNumber)
    ) {
      throw new BadRequestException(
        'Doctors must provide specialization and license number',
      );
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
      dateOfBirth: createUserDto.dateOfBirth
        ? new Date(createUserDto.dateOfBirth)
        : undefined,
    });

    return this.userRepository.save(user);
  }

  async findAll(
    page = 1,
    limit = 10,
    role?: UserRole,
  ): Promise<[User[], number]> {
    const skip = (page - 1) * limit;
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (role) {
      queryBuilder.where('user.role = :role', { role });
    }

    return queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy('user.createdAt', 'DESC')
      .getManyAndCount();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['patientAppointments', 'doctorAppointments', 'prescriptions'],
    });

    if (!user) {
      throw new CustomNotFoundException('User', id);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    console.log('Updating user:', user, updateUserDto);
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    if (
      updateUserDto.role === UserRole.DOCTOR &&
      (!updateUserDto.specialization || !updateUserDto.licenseNumber) &&
      user.role !== UserRole.DOCTOR
    ) {
      throw new BadRequestException(
        'Doctors must provide specialization and license number',
      );
    }

    Object.assign(user, {
      ...updateUserDto,
      dateOfBirth: updateUserDto.dateOfBirth
        ? new Date(updateUserDto.dateOfBirth)
        : user.dateOfBirth,
    });

    return this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }

  async getDoctors(): Promise<User[]> {
    return this.userRepository.find({
      where: { role: UserRole.DOCTOR, isActive: true },
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
  }
}

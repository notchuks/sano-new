import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { MedicalRecordResponseDto } from './dto/medical-record-response.dto';
import { UpdateMedicalRecordDto } from './dto/update-medical-record.dto';
import { MedicalRecordsService } from './medical-records.service';

@ApiTags('Medical Records')
@ApiBearerAuth()
@Controller('medical-records')
@UseGuards(AuthGuard, RolesGuard)
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Post()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new medical record (Doctor only)' })
  @ApiResponse({
    status: 201,
    description: 'Medical record created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createMedicalRecordDto: CreateMedicalRecordDto,
    @CurrentUser() user: { id: string },
  ): Promise<MedicalRecordResponseDto> {
    return this.medicalRecordsService.create(createMedicalRecordDto, user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all medical records (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Medical records retrieved successfully',
  })
  @ApiQuery({ name: 'patientId', required: false })
  @ApiQuery({ name: 'doctorId', required: false })
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('patientId') patientId?: string,
    @Query('doctorId') doctorId?: string,
  ) {
    const { page = 1, limit = 10 } = paginationDto;
    const filters: any = {};

    if (patientId) filters.patientId = patientId;
    if (doctorId) filters.doctorId = doctorId;

    const [data, total] = await this.medicalRecordsService.findAll(
      page,
      limit,
      filters,
    );

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @Get('my-records')
  @Roles(UserRole.PATIENT)
  @ApiOperation({ summary: 'Get current patient medical records' })
  @ApiResponse({
    status: 200,
    description: 'Medical records retrieved successfully',
  })
  async getMyRecords(@CurrentUser() user: { id: string }) {
    return this.medicalRecordsService.getPatientRecords(user.id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.PATIENT)
  @ApiOperation({ summary: 'Get medical record by ID' })
  @ApiResponse({
    status: 200,
    description: 'Medical record retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Medical record not found' })
  async findOne(@Param('id') id: string): Promise<MedicalRecordResponseDto> {
    return this.medicalRecordsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update medical record (Doctor only)' })
  @ApiResponse({
    status: 200,
    description: 'Medical record updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Medical record not found' })
  async update(
    @Param('id') id: string,
    @Body() updateMedicalRecordDto: UpdateMedicalRecordDto,
    @CurrentUser() user: { id: string; role: string },
  ): Promise<MedicalRecordResponseDto> {
    return this.medicalRecordsService.update(
      id,
      updateMedicalRecordDto,
      user.id,
      user.role,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete medical record (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Medical record deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Medical record not found' })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.medicalRecordsService.remove(id, '', 'admin');
    return { message: 'Medical record deleted successfully' };
  }
}

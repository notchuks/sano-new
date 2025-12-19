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
import { PrescriptionStatus } from '../../common/enums/prescription-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { PrescriptionResponseDto } from './dto/prescription-response.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { PrescriptionsService } from './prescriptions.service';

@ApiTags('Prescriptions')
@ApiBearerAuth()
@Controller('prescriptions')
@UseGuards(AuthGuard, RolesGuard)
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post()
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new prescription (Doctor only)' })
  @ApiResponse({
    status: 201,
    description: 'Prescription created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createPrescriptionDto: CreatePrescriptionDto,
    @CurrentUser() user: { id: string },
  ): Promise<PrescriptionResponseDto> {
    return this.prescriptionsService.create(createPrescriptionDto, user.id);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all prescriptions (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Prescriptions retrieved successfully',
  })
  @ApiQuery({ name: 'patientId', required: false })
  @ApiQuery({ name: 'doctorId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: PrescriptionStatus })
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('patientId') patientId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('status') status?: PrescriptionStatus,
  ) {
    const { page = 1, limit = 10 } = paginationDto;
    const filters: any = {};

    if (patientId) filters.patientId = patientId;
    if (doctorId) filters.doctorId = doctorId;
    if (status) filters.status = status;

    const [data, total] = await this.prescriptionsService.findAll(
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

  @Get('my-prescriptions')
  @Roles(UserRole.PATIENT)
  @ApiOperation({ summary: 'Get current patient prescriptions' })
  @ApiResponse({
    status: 200,
    description: 'Prescriptions retrieved successfully',
  })
  async getMyPrescriptions(@CurrentUser() user: { id: string }) {
    return this.prescriptionsService.getPatientPrescriptions(user.id);
  }

  @Get('my-prescriptions/active')
  @Roles(UserRole.PATIENT)
  @ApiOperation({ summary: 'Get active prescriptions for current patient' })
  @ApiResponse({ status: 200, description: 'Active prescriptions retrieved' })
  async getActivePrescriptions(@CurrentUser() user: { id: string }) {
    return this.prescriptionsService.getActivePrescriptions(user.id);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.PATIENT)
  @ApiOperation({ summary: 'Get prescription by ID' })
  @ApiResponse({
    status: 200,
    description: 'Prescription retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Prescription not found' })
  async findOne(@Param('id') id: string): Promise<PrescriptionResponseDto> {
    return this.prescriptionsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update prescription (Doctor only)' })
  @ApiResponse({
    status: 200,
    description: 'Prescription updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Prescription not found' })
  async update(
    @Param('id') id: string,
    @Body() updatePrescriptionDto: UpdatePrescriptionDto,
    @CurrentUser() user: { id: string; role: string },
  ): Promise<PrescriptionResponseDto> {
    return this.prescriptionsService.update(
      id,
      updatePrescriptionDto,
      user.id,
      user.role,
    );
  }

  @Delete(':id')
  @Roles(UserRole.DOCTOR, UserRole.ADMIN)
  @ApiOperation({ summary: 'Cancel prescription (Doctor only)' })
  @ApiResponse({
    status: 200,
    description: 'Prescription cancelled successfully',
  })
  @ApiResponse({ status: 404, description: 'Prescription not found' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: string },
  ): Promise<{ message: string }> {
    await this.prescriptionsService.remove(id, user.id, user.role);
    return { message: 'Prescription cancelled successfully' };
  }
}

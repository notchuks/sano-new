import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PrescriptionStatus } from '../../../common/enums/prescription-status.enum';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class PrescriptionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  patientId: string;

  @ApiProperty()
  doctorId: string;

  @ApiPropertyOptional({ type: () => UserResponseDto })
  patient?: UserResponseDto;

  @ApiPropertyOptional({ type: () => UserResponseDto })
  doctor?: UserResponseDto;

  @ApiPropertyOptional()
  appointmentId?: string;

  @ApiProperty()
  medicationName: string;

  @ApiProperty()
  dosage: string;

  @ApiProperty()
  instructions: string;

  @ApiProperty()
  quantity: number;

  @ApiPropertyOptional()
  refills?: number;

  @ApiPropertyOptional()
  startDate?: Date;

  @ApiPropertyOptional()
  endDate?: Date;

  @ApiProperty({ enum: PrescriptionStatus })
  status: PrescriptionStatus;

  @ApiPropertyOptional()
  notes?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

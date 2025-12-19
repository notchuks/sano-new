import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class VitalSignsDto {
  @ApiPropertyOptional()
  bloodPressure?: string;

  @ApiPropertyOptional()
  heartRate?: number;

  @ApiPropertyOptional()
  temperature?: number;

  @ApiPropertyOptional()
  respiratoryRate?: number;

  @ApiPropertyOptional()
  oxygenSaturation?: number;

  @ApiPropertyOptional()
  weight?: number;

  @ApiPropertyOptional()
  height?: number;
}

export class MedicalRecordResponseDto {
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

  @ApiPropertyOptional()
  chiefComplaint?: string;

  @ApiPropertyOptional()
  historyOfPresentIllness?: string;

  @ApiPropertyOptional()
  physicalExamination?: string;

  @ApiPropertyOptional()
  assessment?: string;

  @ApiPropertyOptional()
  plan?: string;

  @ApiPropertyOptional({ type: () => VitalSignsDto })
  vitalSigns?: VitalSignsDto;

  @ApiPropertyOptional({ type: [String] })
  allergies?: string[];

  @ApiPropertyOptional({ type: [String] })
  medications?: string[];

  @ApiPropertyOptional()
  labResults?: Record<string, any>;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

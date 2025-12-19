import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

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

export class CreateMedicalRecordDto {
  @ApiProperty({ example: 'patient-uuid-here' })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({ example: 'appointment-uuid-here' })
  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @ApiPropertyOptional({ example: 'Headache and fever' })
  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @ApiPropertyOptional({ example: 'Patient reports headache for 3 days...' })
  @IsOptional()
  @IsString()
  historyOfPresentIllness?: string;

  @ApiPropertyOptional({ example: 'Physical examination findings...' })
  @IsOptional()
  @IsString()
  physicalExamination?: string;

  @ApiPropertyOptional({ example: 'Diagnosis and assessment...' })
  @IsOptional()
  @IsString()
  assessment?: string;

  @ApiPropertyOptional({ example: 'Treatment plan...' })
  @IsOptional()
  @IsString()
  plan?: string;

  @ApiPropertyOptional({ type: () => VitalSignsDto })
  @IsOptional()
  @IsObject()
  vitalSigns?: VitalSignsDto;

  @ApiPropertyOptional({ example: ['Penicillin', 'Aspirin'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];

  @ApiPropertyOptional({ example: ['Medication A', 'Medication B'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  labResults?: Record<string, any>;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreatePrescriptionDto {
  @ApiProperty({ example: 'patient-uuid-here' })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({ example: 'appointment-uuid-here' })
  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @ApiProperty({ example: 'Paracetamol 500mg' })
  @IsString()
  medicationName: string;

  @ApiProperty({ example: '500mg' })
  @IsString()
  dosage: string;

  @ApiProperty({ example: 'Take one tablet twice daily with food' })
  @IsString()
  instructions: string;

  @ApiProperty({ example: 30, description: 'Total quantity' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ example: 2, description: 'Number of refills allowed' })
  @IsOptional()
  @IsInt()
  @Min(0)
  refills?: number;

  @ApiPropertyOptional({ example: '2024-12-25' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2025-01-25' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ example: 'For pain relief' })
  @IsOptional()
  @IsString()
  notes?: string;
}

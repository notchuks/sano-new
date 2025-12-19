import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { AppointmentStatus } from '../../../common/enums/appointment-status.enum';

export class CreateAppointmentDto {
  @ApiProperty({ example: 'doctor-uuid-here' })
  @IsUUID()
  doctorId: string;

  @ApiProperty({ example: '2024-12-25' })
  @IsDateString()
  appointmentDate: string;

  @ApiProperty({ example: '14:30', description: 'Time in HH:mm format' })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'Time must be in HH:mm format (24-hour)',
  })
  appointmentTime: string;

  @ApiPropertyOptional({ example: 'Regular checkup' })
  @IsOptional()
  @IsString()
  reason?: string;
}

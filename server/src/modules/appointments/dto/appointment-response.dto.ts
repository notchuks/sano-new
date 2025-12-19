import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AppointmentStatus } from '../../../common/enums/appointment-status.enum';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export class AppointmentResponseDto {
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

  @ApiProperty()
  appointmentDate: Date;

  @ApiProperty()
  appointmentTime: string;

  @ApiPropertyOptional()
  reason?: string;

  @ApiProperty({ enum: AppointmentStatus })
  status: AppointmentStatus;

  @ApiPropertyOptional()
  notes?: string;

  @ApiPropertyOptional()
  diagnosis?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

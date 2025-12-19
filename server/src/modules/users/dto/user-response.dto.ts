import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from '../../../common/enums/gender.enum';
import { IdentificationType } from '../../../common/enums/identification-type.enum';
import { UserRole } from '../../../common/enums/user-role.enum';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiPropertyOptional()
  phoneNumber?: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiPropertyOptional()
  dateOfBirth?: Date;

  @ApiPropertyOptional()
  address?: string;

  @ApiProperty()
  privacyConsent: boolean;

  @ApiPropertyOptional({ enum: Gender })
  gender?: Gender;

  @ApiPropertyOptional()
  occupation?: string;

  @ApiPropertyOptional()
  emergencyContactName?: string;

  @ApiPropertyOptional()
  emergencyContactPhone?: string;

  @ApiPropertyOptional()
  hmoProvider?: string;

  @ApiPropertyOptional()
  hmoNumber?: string;

  @ApiPropertyOptional({ type: [String] })
  allergies?: string[];

  @ApiPropertyOptional({ type: [String] })
  familyMedicalHistory?: string[];

  @ApiPropertyOptional({ type: [String] })
  pastMedicalHistory?: string[];

  @ApiPropertyOptional({ enum: IdentificationType })
  identificationType?: IdentificationType;

  @ApiPropertyOptional()
  identificationNumber?: string;

  @ApiPropertyOptional()
  identificationDocumentUrl?: string;

  @ApiPropertyOptional({ description: 'Primary physician user id' })
  primaryPhysicianId?: string;

  @ApiPropertyOptional()
  specialization?: string;

  @ApiPropertyOptional()
  licenseNumber?: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

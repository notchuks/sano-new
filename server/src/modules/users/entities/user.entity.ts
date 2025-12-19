import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Gender } from '../../../common/enums/gender.enum';
import { IdentificationType } from '../../../common/enums/identification-type.enum';
import { UserRole } from '../../../common/enums/user-role.enum';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Prescription } from '../../prescriptions/entities/prescription.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PATIENT,
  })
  role: UserRole;

  @Column({ nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  address: string;

  @Column({ default: false })
  privacyConsent: boolean;

  @Column({
    type: 'enum',
    enum: Gender,
    nullable: true,
  })
  gender: Gender | null;

  @Column({ nullable: true })
  occupation: string;

  @Column({ nullable: true })
  emergencyContactName: string;

  @Column({ nullable: true })
  emergencyContactPhone: string;

  @Column({ nullable: true })
  hmoProvider: string;

  @Column({ nullable: true })
  hmoNumber: string;

  @Column({ type: 'jsonb', nullable: true })
  allergies: string[] | null;

  @Column({ type: 'jsonb', nullable: true })
  familyMedicalHistory: string[] | null;

  @Column({ type: 'jsonb', nullable: true })
  pastMedicalHistory: string[] | null;

  @Column({
    type: 'enum',
    enum: IdentificationType,
    nullable: true,
  })
  identificationType: IdentificationType | null;

  @Column({ nullable: true })
  identificationNumber: string;

  @Column({ nullable: true })
  identificationDocumentUrl: string;

  // Self-referencing primary physician relationship
  @Column({ type: 'uuid', nullable: true })
  primaryPhysicianId: string | null;

  // The user's primary physician (a doctor user)
  @ManyToOne(() => User, (user) => user.primaryPatients, {
    onDelete: 'SET NULL',
  })
  primaryPhysician: User | null;

  // All patients for whom this user is primary physician
  @OneToMany(() => User, (user) => user.primaryPhysician)
  primaryPatients: User[];

  @Column({ nullable: true })
  specialization: string; // For doctors

  @Column({ nullable: true })
  licenseNumber: string; // For doctors

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  patientAppointments: Appointment[];

  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  doctorAppointments: Appointment[];

  @OneToMany(() => Prescription, (prescription) => prescription.patient)
  prescriptions: Prescription[];

  @OneToMany(() => Prescription, (prescription) => prescription.doctor)
  prescribedBy: Prescription[];
}

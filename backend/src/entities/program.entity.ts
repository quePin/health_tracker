import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
  JoinTable,
} from 'typeorm';
import { User } from './user.entity';
import { Medication } from './medication.entity';
import { PatientEnrollment } from './patient-enrollment.entity';
import { Session } from './session.entity';

export enum ProgramType {
  MENTAL_HEALTH = 'Mental Health',
  VACCINATION = 'Vaccination',
  DIABETES = 'Diabetes',
  OTHER = 'Other',
}

export enum ProgramStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
}

export enum SessionFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

@Entity('programs')
export class Program {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: ProgramType,
  })
  type: ProgramType;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ProgramStatus,
    default: ProgramStatus.ACTIVE,
  })
  status: ProgramStatus;

  @Column({
    type: 'enum',
    enum: SessionFrequency,
    default: SessionFrequency.WEEKLY,
  })
  sessionFrequency: SessionFrequency;

  @ManyToMany(() => Medication, (medication) => medication.programs)
  @JoinTable({ name: 'program_medications' })
  medications: Medication[];

  @ManyToMany(() => User, (user) => user.assignedPrograms)
  assignedStaff: User[];

  @OneToMany(() => PatientEnrollment, (enrollment) => enrollment.program)
  enrollments: PatientEnrollment[];

  @OneToMany(() => Session, (session) => session.program)
  sessions: Session[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


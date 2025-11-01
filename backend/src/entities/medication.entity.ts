import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { Program } from './program.entity';
import { Dispensation } from './dispensation.entity';

export enum MedicationFrequency {
  DAILY = 'Daily',
  TWICE_DAILY = 'Twice Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly',
}

export enum MedicationStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
}

@Entity('medications')
export class Medication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  dosage: string;

  @Column({
    type: 'enum',
    enum: MedicationFrequency,
    default: MedicationFrequency.DAILY,
  })
  frequency: MedicationFrequency;

  @Column({
    type: 'enum',
    enum: MedicationStatus,
    default: MedicationStatus.ACTIVE,
  })
  status: MedicationStatus;

  @ManyToMany(() => Program, (program) => program.medications)
  programs: Program[];

  @OneToMany(() => Dispensation, (dispensation) => dispensation.medication)
  dispensations: Dispensation[];

  @Column({ unique: true })
  medicationId: string; // Auto-generated like M-001

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


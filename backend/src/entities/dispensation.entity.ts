import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Patient } from './patient.entity';
import { Medication } from './medication.entity';
import { Program } from './program.entity';
import { User } from './user.entity';

@Entity('dispensations')
export class Dispensation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Patient, (patient) => patient.dispensations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @ManyToOne(() => Medication, (medication) => medication.dispensations)
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @Column()
  medicationId: string;

  @ManyToOne(() => Program)
  @JoinColumn({ name: 'programId' })
  program: Program;

  @Column()
  programId: string;

  @Column({ type: 'timestamp' })
  dispensedAt: Date;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'dispensedById' })
  dispensedBy: User;

  @Column()
  dispensedById: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


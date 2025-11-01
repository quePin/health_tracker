import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Dispensation } from '../../entities/dispensation.entity';
import { Medication, MedicationFrequency, MedicationStatus } from '../../entities/medication.entity';
import { Patient, PatientStatus } from '../../entities/patient.entity';
import { CreateDispensationDto } from './dto/create-dispensation.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';
import { startOfDay, endOfDay, startOfMonth, endOfMonth } from 'date-fns';

@Injectable()
export class DispensationsService {
  constructor(
    @InjectRepository(Dispensation)
    private dispensationRepository: Repository<Dispensation>,
    @InjectRepository(Medication)
    private medicationRepository: Repository<Medication>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async create(createDispensationDto: CreateDispensationDto, userId: string) {
    const medication = await this.medicationRepository.findOne({
      where: { id: createDispensationDto.medicationId },
    });

    if (!medication) {
      throw new NotFoundException('Medication not found');
    }

    // Check for duplicate based on frequency
    await this.checkDuplicateDispensation(
      createDispensationDto.patientId,
      createDispensationDto.medicationId,
      medication.frequency,
      new Date(createDispensationDto.dispensedAt),
    );

    const dispensation = this.dispensationRepository.create({
      ...createDispensationDto,
      dispensedAt: new Date(createDispensationDto.dispensedAt),
      dispensedById: userId,
    });

    const savedDispensation = await this.dispensationRepository.save(dispensation);

    await this.activityLogsService.create(
      ActivityType.MEDICATION,
      `Dispensed ${medication.name} ${medication.dosage} to patient`,
      userId,
      { 
        dispensationId: savedDispensation.id,
        patientId: createDispensationDto.patientId,
        medicationId: medication.id,
      },
    );

    return this.findOne(savedDispensation.id);
  }

  async checkDuplicateDispensation(
    patientId: string,
    medicationId: string,
    frequency: MedicationFrequency,
    dispensedAt: Date,
  ) {
    let startDate: Date;
    let endDate: Date;

    if (frequency === MedicationFrequency.DAILY || frequency === MedicationFrequency.TWICE_DAILY) {
      // Check if already dispensed today
      startDate = startOfDay(dispensedAt);
      endDate = endOfDay(dispensedAt);
    } else if (frequency === MedicationFrequency.MONTHLY) {
      // Check if already dispensed this month
      startDate = startOfMonth(dispensedAt);
      endDate = endOfMonth(dispensedAt);
    } else {
      // Weekly - check last 7 days
      startDate = new Date(dispensedAt);
      startDate.setDate(startDate.getDate() - 7);
      endDate = dispensedAt;
    }

    const existing = await this.dispensationRepository.findOne({
      where: {
        patientId,
        medicationId,
        dispensedAt: Between(startDate, endDate),
      },
    });

    if (existing) {
      const hoursAgo = Math.floor(
        (new Date().getTime() - existing.dispensedAt.getTime()) / (1000 * 60 * 60),
      );
      throw new BadRequestException(
        `Duplicate dispensation prevented. This medication was already dispensed ${hoursAgo} hours ago.`,
      );
    }
  }

  async findAll(filters?: {
    patientId?: string;
    programId?: string;
    medicationId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const query = this.dispensationRepository
      .createQueryBuilder('dispensation')
      .leftJoinAndSelect('dispensation.patient', 'patient')
      .leftJoinAndSelect('dispensation.medication', 'medication')
      .leftJoinAndSelect('dispensation.program', 'program')
      .leftJoinAndSelect('dispensation.dispensedBy', 'dispensedBy');

    if (filters?.patientId) {
      query.andWhere('dispensation.patientId = :patientId', { patientId: filters.patientId });
    }

    if (filters?.programId) {
      query.andWhere('dispensation.programId = :programId', { programId: filters.programId });
    }

    if (filters?.medicationId) {
      query.andWhere('dispensation.medicationId = :medicationId', {
        medicationId: filters.medicationId,
      });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('dispensation.dispensedAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('dispensation.dispensedAt', 'DESC').getMany();
  }

  async findOne(id: string) {
    const dispensation = await this.dispensationRepository.findOne({
      where: { id },
      relations: ['patient', 'medication', 'program', 'dispensedBy'],
    });

    if (!dispensation) {
      throw new NotFoundException('Dispensation not found');
    }

    return dispensation;
  }

  async getPatientHistory(patientId: string) {
    return this.dispensationRepository.find({
      where: { patientId },
      relations: ['medication', 'program', 'dispensedBy'],
      order: { dispensedAt: 'DESC' },
    });
  }

  async getPendingDispensations() {
    // Get all active patient-medication combinations
    // Calculate next due dates and find overdue ones
    const now = new Date();
    const query = this.dispensationRepository
      .createQueryBuilder('dispensation')
      .leftJoinAndSelect('dispensation.patient', 'patient')
      .leftJoinAndSelect('dispensation.medication', 'medication')
      .leftJoinAndSelect('dispensation.program', 'program')
      .where('patient.status = :status', { status: PatientStatus.ACTIVE })
      .andWhere('medication.status = :medStatus', { medStatus: MedicationStatus.ACTIVE })
      .orderBy('dispensation.dispensedAt', 'DESC');

    const recentDispensations = await query.getMany();
    
    // Group by patient-medication and calculate next due
    // This is a simplified version - in production, you'd want more sophisticated logic
    return recentDispensations;
  }

  async getOverdueCount() {
    // Calculate overdue medications based on frequency and last dispensation
    // Simplified version
    const allDispensations = await this.dispensationRepository
      .createQueryBuilder('dispensation')
      .leftJoinAndSelect('dispensation.medication', 'medication')
      .leftJoinAndSelect('dispensation.patient', 'patient')
      .where('patient.status = :status', { status: PatientStatus.ACTIVE })
      .getMany();

    // This would need more complex logic to determine overdue status
    // For now, return a placeholder
    return { count: 0 };
  }
}


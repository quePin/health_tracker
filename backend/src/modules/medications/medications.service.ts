import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Medication } from '../../entities/medication.entity';
import { Program } from '../../entities/program.entity';
import { CreateMedicationDto } from './dto/create-medication.dto';
import { UpdateMedicationDto } from './dto/update-medication.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class MedicationsService {
  constructor(
    @InjectRepository(Medication)
    private medicationRepository: Repository<Medication>,
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async generateMedicationId(): Promise<string> {
    const lastMedication = await this.medicationRepository
      .createQueryBuilder('medication')
      .where("medication.medicationId LIKE 'M-%'")
      .orderBy('medication.medicationId', 'DESC')
      .getOne();

    if (!lastMedication) {
      return 'M-001';
    }

    const lastNumber = parseInt(lastMedication.medicationId.replace('M-', ''));
    return `M-${String(lastNumber + 1).padStart(3, '0')}`;
  }

  async create(createMedicationDto: CreateMedicationDto, userId: string) {
    const medicationId = await this.generateMedicationId();
    const medication = this.medicationRepository.create({
      ...createMedicationDto,
      medicationId,
    });

    const savedMedication = await this.medicationRepository.save(medication);

    if (createMedicationDto.programIds && createMedicationDto.programIds.length > 0) {
      // Programs will be assigned via update
      await this.update(savedMedication.id, { programIds: createMedicationDto.programIds }, userId);
    }

    await this.activityLogsService.create(
      ActivityType.MEDICATION,
      `Created medication: ${savedMedication.name} ${savedMedication.dosage}`,
      userId,
      { medicationId: savedMedication.id },
    );

    return this.findOne(savedMedication.id);
  }

  async findAll(search?: string) {
    const query = this.medicationRepository
      .createQueryBuilder('medication')
      .leftJoinAndSelect('medication.programs', 'programs');

    if (search) {
      query.where(
        '(medication.name ILIKE :search OR medication.dosage ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    return query.orderBy('medication.createdAt', 'DESC').getMany();
  }

  async findOne(id: string) {
    const medication = await this.medicationRepository.findOne({
      where: { id },
      relations: ['programs'],
    });

    if (!medication) {
      throw new NotFoundException('Medication not found');
    }

    return medication;
  }

  async update(id: string, updateMedicationDto: UpdateMedicationDto, userId: string) {
    const medication = await this.medicationRepository.findOne({
      where: { id },
      relations: ['programs'],
    });

    if (!medication) {
      throw new NotFoundException('Medication not found');
    }

    if (updateMedicationDto.programIds) {
      const programs = await this.programRepository.findBy({
        id: In(updateMedicationDto.programIds),
      });
      medication.programs = programs;
      delete updateMedicationDto.programIds;
    }

    Object.assign(medication, updateMedicationDto);
    const savedMedication = await this.medicationRepository.save(medication);

    await this.activityLogsService.create(
      ActivityType.MEDICATION,
      `Updated medication: ${savedMedication.name}`,
      userId,
      { medicationId: savedMedication.id },
    );

    return this.findOne(savedMedication.id);
  }

  async remove(id: string, userId: string) {
    const medication = await this.medicationRepository.findOne({ where: { id } });
    if (!medication) {
      throw new NotFoundException('Medication not found');
    }

    await this.medicationRepository.remove(medication);

    await this.activityLogsService.create(
      ActivityType.MEDICATION,
      `Deleted medication: ${medication.name}`,
      userId,
      { medicationId: id },
    );

    return { message: 'Medication deleted successfully' };
  }
}


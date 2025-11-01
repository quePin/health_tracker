import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Program } from '../../entities/program.entity';
import { Medication } from '../../entities/medication.entity';
import { CreateProgramDto } from './dto/create-program.dto';
import { UpdateProgramDto } from './dto/update-program.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class ProgramsService {
  constructor(
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
    @InjectRepository(Medication)
    private medicationRepository: Repository<Medication>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async create(createProgramDto: CreateProgramDto, userId: string) {
    const program = this.programRepository.create(createProgramDto);

    if (createProgramDto.medicationIds && createProgramDto.medicationIds.length > 0) {
      const medications = await this.medicationRepository.findBy({
        id: In(createProgramDto.medicationIds),
      });
      program.medications = medications;
    }

    const savedProgram = await this.programRepository.save(program);

    await this.activityLogsService.create(
      ActivityType.PROGRAM,
      `Created program: ${savedProgram.name}`,
      userId,
      { programId: savedProgram.id },
    );

    return this.findOne(savedProgram.id);
  }

  async findAll(filters?: {
    type?: string;
    status?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const query = this.programRepository
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.medications', 'medications')
      .leftJoinAndSelect('program.assignedStaff', 'assignedStaff')
      .loadRelationCountAndMap('program.totalPatients', 'program.enrollments');

    if (filters?.type) {
      query.andWhere('program.type = :type', { type: filters.type });
    }

    if (filters?.status) {
      query.andWhere('program.status = :status', { status: filters.status });
    }

    if (filters?.search) {
      query.andWhere(
        '(program.name ILIKE :search OR program.description ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('program.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('program.createdAt', 'DESC').getMany();
  }

  async findOne(id: string) {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['medications', 'assignedStaff', 'enrollments'],
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    return program;
  }

  async update(id: string, updateProgramDto: UpdateProgramDto, userId: string) {
    const program = await this.programRepository.findOne({
      where: { id },
      relations: ['medications'],
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    if (updateProgramDto.medicationIds) {
      const medications = await this.medicationRepository.findBy({
        id: In(updateProgramDto.medicationIds),
      });
      program.medications = medications;
      delete updateProgramDto.medicationIds;
    }

    Object.assign(program, updateProgramDto);
    const savedProgram = await this.programRepository.save(program);

    await this.activityLogsService.create(
      ActivityType.PROGRAM,
      `Updated program: ${savedProgram.name}`,
      userId,
      { programId: savedProgram.id },
    );

    return this.findOne(savedProgram.id);
  }

  async remove(id: string, userId: string) {
    const program = await this.programRepository.findOne({ where: { id } });
    if (!program) {
      throw new NotFoundException('Program not found');
    }

    await this.programRepository.remove(program);

    await this.activityLogsService.create(
      ActivityType.PROGRAM,
      `Deleted program: ${program.name}`,
      userId,
      { programId: id },
    );

    return { message: 'Program deleted successfully' };
  }
}


import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Session, SessionFrequency } from '../../entities/session.entity';
import { Program } from '../../entities/program.entity';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
  ) {}

  async create(createSessionDto: CreateSessionDto, userId: string) {
    const program = await this.programRepository.findOne({
      where: { id: createSessionDto.programId },
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    const session = this.sessionRepository.create({
      ...createSessionDto,
      scheduledDate: new Date(createSessionDto.scheduledDate),
    });

    const savedSession = await this.sessionRepository.save(session);

    return this.findOne(savedSession.id);
  }

  async findAll(filters?: {
    programId?: string;
    frequency?: SessionFrequency;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const query = this.sessionRepository
      .createQueryBuilder('session')
      .leftJoinAndSelect('session.program', 'program')
      .leftJoinAndSelect('session.attendances', 'attendances')
      .loadRelationCountAndMap('session.attendanceCount', 'session.attendances');

    if (filters?.programId) {
      query.andWhere('session.programId = :programId', { programId: filters.programId });
    }

    if (filters?.frequency) {
      query.andWhere('session.frequency = :frequency', { frequency: filters.frequency });
    }

    if (filters?.status) {
      query.andWhere('session.status = :status', { status: filters.status });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('session.scheduledDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    return query.orderBy('session.scheduledDate', 'DESC').getMany();
  }

  async findOne(id: string) {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['program', 'attendances', 'attendances.patient'],
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async update(id: string, updateSessionDto: UpdateSessionDto) {
    const session = await this.sessionRepository.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const updateData: any = { ...updateSessionDto };
    if (updateSessionDto.scheduledDate) {
      updateData.scheduledDate = new Date(updateSessionDto.scheduledDate);
    }

    Object.assign(session, updateData);
    return this.sessionRepository.save(session);
  }

  async remove(id: string) {
    const session = await this.sessionRepository.findOne({ where: { id } });
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    await this.sessionRepository.remove(session);
    return { message: 'Session deleted successfully' };
  }
}


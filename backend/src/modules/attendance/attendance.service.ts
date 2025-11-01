import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';
import { Session } from '../../entities/session.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async create(createAttendanceDto: CreateAttendanceDto, userId: string) {
    const session = await this.sessionRepository.findOne({
      where: { id: createAttendanceDto.sessionId },
      relations: ['program'],
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const attendances = createAttendanceDto.attendances.map((att) =>
      this.attendanceRepository.create({
        patientId: att.patientId,
        sessionId: createAttendanceDto.sessionId,
        status: att.status,
        checkInTime: att.checkInTime ? new Date(att.checkInTime) : new Date(),
        notes: att.notes,
        markedById: userId,
      }),
    );

    const savedAttendances = await this.attendanceRepository.save(attendances);

    await this.activityLogsService.create(
      ActivityType.ATTENDANCE,
      `Marked attendance for ${savedAttendances.length} patients in ${session.program.name}`,
      userId,
      { sessionId: session.id, count: savedAttendances.length },
    );

    return savedAttendances;
  }

  async findAll(filters?: {
    sessionId?: string;
    programId?: string;
    date?: string;
    status?: AttendanceStatus;
  }) {
    const query = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.patient', 'patient')
      .leftJoinAndSelect('attendance.session', 'session')
      .leftJoinAndSelect('session.program', 'program')
      .leftJoinAndSelect('attendance.markedBy', 'markedBy');

    if (filters?.sessionId) {
      query.andWhere('attendance.sessionId = :sessionId', { sessionId: filters.sessionId });
    }

    if (filters?.programId) {
      query.andWhere('program.id = :programId', { programId: filters.programId });
    }

    if (filters?.date) {
      query.andWhere('DATE(attendance.createdAt) = :date', { date: filters.date });
    }

    if (filters?.status) {
      query.andWhere('attendance.status = :status', { status: filters.status });
    }

    return query.orderBy('attendance.createdAt', 'DESC').getMany();
  }

  async update(id: string, updateAttendanceDto: UpdateAttendanceDto, userId: string) {
    const attendance = await this.attendanceRepository.findOne({ where: { id } });
    if (!attendance) {
      throw new NotFoundException('Attendance not found');
    }

    Object.assign(attendance, {
      ...updateAttendanceDto,
      markedById: userId,
    });

    return this.attendanceRepository.save(attendance);
  }

  async bulkUpdate(
    sessionId: string,
    updates: Array<{ id: string; status: AttendanceStatus }>,
    userId: string,
  ) {
    const attendances = await this.attendanceRepository.find({
      where: { sessionId },
    });

    for (const update of updates) {
      const attendance = attendances.find((a) => a.id === update.id);
      if (attendance) {
        attendance.status = update.status;
        attendance.markedById = userId;
      }
    }

    return this.attendanceRepository.save(attendances);
  }

  async getStatistics(programId?: string, startDate?: string, endDate?: string) {
    const query = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.session', 'session')
      .leftJoinAndSelect('session.program', 'program');

    if (programId) {
      query.andWhere('program.id = :programId', { programId });
    }

    if (startDate && endDate) {
      query.andWhere('attendance.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    const attendances = await query.getMany();
    const total = attendances.length;
    const present = attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length;
    const absent = attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;
    const late = attendances.filter((a) => a.status === AttendanceStatus.LATE).length;
    const excused = attendances.filter((a) => a.status === AttendanceStatus.EXCUSED).length;

    return {
      total,
      present,
      absent,
      late,
      excused,
      attendanceRate: total > 0 ? ((present + late) / total) * 100 : 0,
    };
  }
}


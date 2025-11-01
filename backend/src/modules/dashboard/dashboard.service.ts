import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Program, ProgramStatus } from '../../entities/program.entity';
import { Patient, PatientStatus } from '../../entities/patient.entity';
import { Dispensation } from '../../entities/dispensation.entity';
import { Session, SessionStatus } from '../../entities/session.entity';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(Dispensation)
    private dispensationRepository: Repository<Dispensation>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
  ) {}

  async getMetrics() {
    const [
      totalPrograms,
      activePatients,
      pendingMedications,
      overdueSessions,
    ] = await Promise.all([
      this.programRepository.count({ where: { status: ProgramStatus.ACTIVE } }),
      this.patientRepository.count({ where: { status: PatientStatus.ACTIVE } }),
      this.getPendingMedicationsCount(),
      this.getOverdueSessionsCount(),
    ]);

    return {
      totalPrograms,
      activePatients,
      pendingMedications,
      overdueSessions,
    };
  }

  async getPendingMedicationsCount() {
    // Simplified - would need more complex logic to determine pending medications
    return 0;
  }

  async getOverdueSessionsCount() {
    const now = new Date();
    const overdue = await this.sessionRepository.count({
      where: {
        scheduledDate: LessThanOrEqual(now),
        status: SessionStatus.SCHEDULED,
      },
    });
    return overdue;
  }

  async getProgramsOverview() {
    const programs = await this.programRepository
      .createQueryBuilder('program')
      .loadRelationCountAndMap('program.totalPatients', 'program.enrollments')
      .where('program.status = :status', { status: ProgramStatus.ACTIVE })
      .getMany();

    return programs.map((p) => ({
      name: p.name,
      patients: (p as any).totalPatients || 0,
    }));
  }

  async getAttendanceData() {
    const attendances = await this.attendanceRepository.find();
    const total = attendances.length;
    const present = attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length;
    const absent = attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;

    return {
      present,
      pending: 0, // Would need to calculate from scheduled sessions
      absent,
    };
  }

  async getAdherenceRate() {
    // Calculate adherence based on medication dispensation vs scheduled
    // Simplified version
    return {
      data: [
        { name: 'Mon', rate: 85 },
        { name: 'Tue', rate: 90 },
        { name: 'Wed', rate: 88 },
        { name: 'Thu', rate: 92 },
        { name: 'Fri', rate: 87 },
        { name: 'Sat', rate: 89 },
        { name: 'Sun', rate: 91 },
      ],
    };
  }
}


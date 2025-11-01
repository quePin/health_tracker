import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Patient } from '../../entities/patient.entity';
import { Program } from '../../entities/program.entity';
import { Medication } from '../../entities/medication.entity';
import { Attendance, AttendanceStatus } from '../../entities/attendance.entity';
import { User } from '../../entities/user.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
    @InjectRepository(Medication)
    private medicationRepository: Repository<Medication>,
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async generatePatientReport(filters?: { programId?: string; startDate?: string; endDate?: string }) {
    const query = this.patientRepository
      .createQueryBuilder('patient')
      .leftJoinAndSelect('patient.enrollments', 'enrollments')
      .leftJoinAndSelect('enrollments.program', 'program');

    if (filters?.programId) {
      query.andWhere('program.id = :programId', { programId: filters.programId });
    }

    const patients = await query.getMany();
    
    // Format for CSV export
    return patients.map((p) => ({
      id: p.patientId,
      name: p.fullName,
      email: p.email || '',
      program: p.enrollments?.[0]?.program?.name || '',
      enrollmentDate: p.enrollments?.[0]?.enrollmentDate || '',
      status: p.status,
    }));
  }

  async generateProgramReport(filters?: { startDate?: string; endDate?: string }) {
    const programs = await this.programRepository
      .createQueryBuilder('program')
      .loadRelationCountAndMap('program.totalPatients', 'program.enrollments')
      .getMany();

    return programs.map((p) => ({
      'Program Name': p.name,
      Type: p.type,
      'Total Patients': (p as any).totalPatients || 0,
      Status: p.status,
      'Created Date': p.createdAt,
    }));
  }

  async generateMedicationReport() {
    const medications = await this.medicationRepository
      .createQueryBuilder('medication')
      .leftJoinAndSelect('medication.programs', 'programs')
      .getMany();

    return medications.map((m) => ({
      Medication: m.name,
      Dosage: m.dosage,
      Frequency: m.frequency,
      'Assigned Programs': m.programs.map((p) => p.name).join(', '),
      Status: m.status,
    }));
  }

  async generateAttendanceReport(filters?: { programId?: string; startDate?: string; endDate?: string }) {
    const query = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.session', 'session')
      .leftJoinAndSelect('session.program', 'program')
      .leftJoinAndSelect('attendance.patient', 'patient');

    if (filters?.programId) {
      query.andWhere('program.id = :programId', { programId: filters.programId });
    }

    if (filters?.startDate && filters?.endDate) {
      query.andWhere('attendance.createdAt BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const attendances = await query.getMany();

    // Group by session
    const grouped = attendances.reduce((acc, att) => {
      const sessionDate = att.session.scheduledDate.toISOString().split('T')[0];
      const key = `${att.session.program.name}_${sessionDate}`;
      if (!acc[key]) {
        acc[key] = {
          'Session Date': sessionDate,
          Program: att.session.program.name,
          Scheduled: 0,
          Attended: 0,
          Missed: 0,
        };
      }
      acc[key].Scheduled++;
      if (att.status === AttendanceStatus.PRESENT || att.status === AttendanceStatus.LATE) {
        acc[key].Attended++;
      } else {
        acc[key].Missed++;
      }
      return acc;
    }, {});

    return Object.values(grouped).map((row: any) => ({
      ...row,
      'Attendance Rate': `${((row.Attended / row.Scheduled) * 100).toFixed(0)}%`,
    }));
  }

  async generateUserReport() {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.assignedPrograms', 'programs')
      .getMany();

    return users.map((u) => ({
      Name: u.name,
      Email: u.email,
      Role: u.role,
      'Assigned Programs': u.assignedPrograms?.map((p) => p.name).join(', ') || '',
      Status: u.status,
      Created: u.createdAt,
    }));
  }
}


import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from '../../entities/patient.entity';
import { PatientEnrollment } from '../../entities/patient-enrollment.entity';
import { Program } from '../../entities/program.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { EnrollPatientDto } from './dto/enroll-patient.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(PatientEnrollment)
    private enrollmentRepository: Repository<PatientEnrollment>,
    @InjectRepository(Program)
    private programRepository: Repository<Program>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async generatePatientId(): Promise<string> {
    const lastPatient = await this.patientRepository
      .createQueryBuilder('patient')
      .where("patient.patientId LIKE 'P-%'")
      .orderBy('patient.patientId', 'DESC')
      .getOne();

    if (!lastPatient) {
      return 'P-1001';
    }

    const lastNumber = parseInt(lastPatient.patientId.replace('P-', ''));
    return `P-${lastNumber + 1}`;
  }

  async create(createPatientDto: CreatePatientDto, userId: string) {
    const patientId = await this.generatePatientId();
    const patient = this.patientRepository.create({
      ...createPatientDto,
      patientId,
    });

    const savedPatient = await this.patientRepository.save(patient);

    await this.activityLogsService.create(
      ActivityType.USER,
      `Created patient: ${savedPatient.fullName}`,
      userId,
      { patientId: savedPatient.id },
    );

    return savedPatient;
  }

  async findAll(filters?: { search?: string; programId?: string; status?: string }) {
    const query = this.patientRepository
      .createQueryBuilder('patient')
      .leftJoinAndSelect('patient.enrollments', 'enrollments')
      .leftJoinAndSelect('enrollments.program', 'program');

    if (filters?.search) {
      query.where(
        '(patient.fullName ILIKE :search OR patient.patientId ILIKE :search OR patient.email ILIKE :search OR patient.contactNumber ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.programId) {
      query.andWhere('program.id = :programId', { programId: filters.programId });
    }

    if (filters?.status) {
      query.andWhere('patient.status = :status', { status: filters.status });
    }

    return query.orderBy('patient.createdAt', 'DESC').getMany();
  }

  async findOne(id: string) {
    const patient = await this.patientRepository.findOne({
      where: { id },
      relations: ['enrollments', 'enrollments.program', 'enrollments.assignedStaff'],
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, userId: string) {
    const patient = await this.patientRepository.findOne({ where: { id } });
    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    Object.assign(patient, updatePatientDto);
    const savedPatient = await this.patientRepository.save(patient);

    await this.activityLogsService.create(
      ActivityType.USER,
      `Updated patient: ${savedPatient.fullName}`,
      userId,
      { patientId: savedPatient.id },
    );

    return savedPatient;
  }

  async enroll(enrollPatientDto: EnrollPatientDto, userId: string) {
    const patient = await this.patientRepository.findOne({
      where: { id: enrollPatientDto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const program = await this.programRepository.findOne({
      where: { id: enrollPatientDto.programId },
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    // Check if already enrolled
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        patientId: enrollPatientDto.patientId,
        programId: enrollPatientDto.programId,
      },
    });

    if (existingEnrollment) {
      throw new BadRequestException('Patient is already enrolled in this program');
    }

    const enrollment = this.enrollmentRepository.create({
      patientId: enrollPatientDto.patientId,
      programId: enrollPatientDto.programId,
      assignedStaffId: enrollPatientDto.assignedStaffId,
      enrollmentDate: enrollPatientDto.enrollmentDate || new Date(),
    });

    const savedEnrollment = await this.enrollmentRepository.save(enrollment);

    await this.activityLogsService.create(
      ActivityType.ENROLLMENT,
      `Enrolled ${patient.fullName} in ${program.name}`,
      userId,
      { patientId: patient.id, programId: program.id },
    );

    return this.findOne(enrollPatientDto.patientId);
  }

  async getPatientStats(patientId: string) {
    const patient = await this.findOne(patientId);
    
    // This would calculate stats from attendances and dispensations
    // For now, return basic info
    return {
      patient,
      enrollments: patient.enrollments,
    };
  }
}


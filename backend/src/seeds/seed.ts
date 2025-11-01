import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, UserStatus } from '../entities/user.entity';
import { Program, ProgramType, ProgramStatus, SessionFrequency } from '../entities/program.entity';
import { Medication, MedicationFrequency, MedicationStatus } from '../entities/medication.entity';

export async function seedDatabase(dataSource: DataSource) {
  const userRepository = dataSource.getRepository(User);
  const programRepository = dataSource.getRepository(Program);
  const medicationRepository = dataSource.getRepository(Medication);

  // Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = userRepository.create({
    name: 'Dr. Smith',
    email: 'admin@healthtrack.app',
    password: adminPassword,
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
  });
  await userRepository.save(admin);

  // Create Healthcare Staff
  const staffPassword = await bcrypt.hash('staff123', 10);
  const staff = userRepository.create({
    name: 'Nurse Johnson',
    email: 'staff@healthtrack.app',
    password: staffPassword,
    role: UserRole.HEALTHCARE_STAFF,
    status: UserStatus.ACTIVE,
  });
  await userRepository.save(staff);

  // Create Guest User
  const guestPassword = await bcrypt.hash('guest123', 10);
  const guest = userRepository.create({
    name: 'Guest User',
    email: 'guest@healthtrack.app',
    password: guestPassword,
    role: UserRole.GUEST,
    status: UserStatus.ACTIVE,
  });
  await userRepository.save(guest);

  // Create Medications
  const sertraline = medicationRepository.create({
    name: 'Sertraline',
    dosage: '50mg',
    frequency: MedicationFrequency.DAILY,
    status: MedicationStatus.ACTIVE,
    medicationId: 'M-001',
  });
  await medicationRepository.save(sertraline);

  const metformin = medicationRepository.create({
    name: 'Metformin',
    dosage: '500mg',
    frequency: MedicationFrequency.TWICE_DAILY,
    status: MedicationStatus.ACTIVE,
    medicationId: 'M-002',
  });
  await medicationRepository.save(metformin);

  const aspirin = medicationRepository.create({
    name: 'Aspirin',
    dosage: '81mg',
    frequency: MedicationFrequency.DAILY,
    status: MedicationStatus.ACTIVE,
    medicationId: 'M-003',
  });
  await medicationRepository.save(aspirin);

  // Create Programs
  const mentalHealthProgram = programRepository.create({
    name: 'Mental Health Support',
    type: ProgramType.MENTAL_HEALTH,
    description: 'Weekly group sessions and one-on-one consultations for mental health support.',
    status: ProgramStatus.ACTIVE,
    sessionFrequency: SessionFrequency.WEEKLY,
    medications: [sertraline, aspirin],
    assignedStaff: [admin, staff],
  });
  await programRepository.save(mentalHealthProgram);

  const vaccinationProgram = programRepository.create({
    name: 'Vaccination Schedule',
    type: ProgramType.VACCINATION,
    description: 'Regular vaccination schedules for children and adults.',
    status: ProgramStatus.ACTIVE,
    sessionFrequency: SessionFrequency.MONTHLY,
    assignedStaff: [staff],
  });
  await programRepository.save(vaccinationProgram);

  const diabetesProgram = programRepository.create({
    name: 'Diabetes Management',
    type: ProgramType.DIABETES,
    description: 'Comprehensive diabetes management program with regular monitoring.',
    status: ProgramStatus.ACTIVE,
    sessionFrequency: SessionFrequency.WEEKLY,
    medications: [metformin, aspirin],
    assignedStaff: [admin],
  });
  await programRepository.save(diabetesProgram);

  console.log('✅ Seed data created successfully!');
  console.log('📧 Admin: admin@healthtrack.app / admin123');
  console.log('📧 Staff: staff@healthtrack.app / staff123');
  console.log('📧 Guest: guest@healthtrack.app / guest123');
}


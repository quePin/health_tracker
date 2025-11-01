import { IsString, IsNotEmpty, IsOptional, IsDateString, IsEnum, IsEmail } from 'class-validator';
import { Gender, PatientStatus } from '../../../entities/patient.entity';

export class CreatePatientDto {
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @IsEnum(Gender)
  @IsNotEmpty()
  gender: Gender;

  @IsString()
  @IsOptional()
  contactNumber?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  emergencyContact?: string;

  @IsString()
  @IsOptional()
  medicalNotes?: string;

  @IsEnum(PatientStatus)
  @IsOptional()
  status?: PatientStatus;
}


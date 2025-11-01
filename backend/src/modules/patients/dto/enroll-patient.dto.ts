import { IsString, IsNotEmpty, IsOptional, IsDateString, IsUUID } from 'class-validator';

export class EnrollPatientDto {
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @IsUUID()
  @IsNotEmpty()
  programId: string;

  @IsUUID()
  @IsOptional()
  assignedStaffId?: string;

  @IsDateString()
  @IsOptional()
  enrollmentDate?: string;
}


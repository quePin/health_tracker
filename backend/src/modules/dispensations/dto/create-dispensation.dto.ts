import { IsUUID, IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';

export class CreateDispensationDto {
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @IsUUID()
  @IsNotEmpty()
  medicationId: string;

  @IsUUID()
  @IsNotEmpty()
  programId: string;

  @IsDateString()
  @IsNotEmpty()
  dispensedAt: string;

  @IsString()
  @IsOptional()
  notes?: string;
}


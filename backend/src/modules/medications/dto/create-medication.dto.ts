import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray } from 'class-validator';
import { MedicationFrequency, MedicationStatus } from '../../../entities/medication.entity';

export class CreateMedicationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  dosage: string;

  @IsEnum(MedicationFrequency)
  @IsNotEmpty()
  frequency: MedicationFrequency;

  @IsEnum(MedicationStatus)
  @IsOptional()
  status?: MedicationStatus;

  @IsArray()
  @IsOptional()
  programIds?: string[];

  @IsString()
  @IsOptional()
  programType?: string;
}


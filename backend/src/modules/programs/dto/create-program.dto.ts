import { IsString, IsNotEmpty, IsOptional, IsEnum, IsArray } from 'class-validator';
import { ProgramType, ProgramStatus, SessionFrequency } from '../../../entities/program.entity';

export class CreateProgramDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(ProgramType)
  @IsNotEmpty()
  type: ProgramType;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(ProgramStatus)
  @IsOptional()
  status?: ProgramStatus;

  @IsEnum(SessionFrequency)
  @IsOptional()
  sessionFreq?: SessionFrequency;

  @IsArray()
  @IsOptional()
  medicationIds?: string[];
}


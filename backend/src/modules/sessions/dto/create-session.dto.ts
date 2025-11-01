import { IsUUID, IsNotEmpty, IsOptional, IsString, IsDateString, IsEnum } from 'class-validator';
import { SessionFrequency } from '../../../entities/session.entity';

export class CreateSessionDto {
  @IsUUID()
  @IsNotEmpty()
  programId: string;

  @IsDateString()
  @IsNotEmpty()
  scheduledDate: string;

  @IsEnum(SessionFrequency)
  @IsNotEmpty()
  frequency: SessionFrequency;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}


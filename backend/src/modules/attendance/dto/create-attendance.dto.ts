import { IsUUID, IsNotEmpty, IsOptional, IsString, IsEnum, IsArray, ValidateNested, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { AttendanceStatus } from '../../../entities/attendance.entity';

class PatientAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  patientId: string;

  @IsEnum(AttendanceStatus)
  @IsNotEmpty()
  status: AttendanceStatus;

  @IsDateString()
  @IsOptional()
  checkInTime?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  sessionId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PatientAttendanceDto)
  @IsNotEmpty()
  attendances: PatientAttendanceDto[];
}


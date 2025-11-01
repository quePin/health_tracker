import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import { AttendanceStatus } from '../../../entities/attendance.entity';

export class UpdateAttendanceDto {
  @IsEnum(AttendanceStatus)
  @IsOptional()
  status?: AttendanceStatus;

  @IsDateString()
  @IsOptional()
  checkInTime?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}


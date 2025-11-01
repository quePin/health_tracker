import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { AttendanceStatus } from '../../entities/attendance.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/user.decorator';

@ApiTags('Attendance')
@ApiBearerAuth('JWT-auth')
@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @ApiOperation({ summary: 'Mark attendance', description: 'Mark attendance for multiple patients in a session' })
  @ApiResponse({ status: 201, description: 'Attendance marked successfully' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  create(@Body() createAttendanceDto: CreateAttendanceDto, @CurrentUser() user: any) {
    return this.attendanceService.create(createAttendanceDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all attendance records', description: 'Get all attendance records with optional filters' })
  @ApiQuery({ name: 'sessionId', required: false, description: 'Filter by session UUID' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program UUID' })
  @ApiQuery({ name: 'date', required: false, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'status', required: false, enum: ['Present', 'Absent', 'Late', 'Excused'] })
  @ApiResponse({ status: 200, description: 'List of attendance records retrieved successfully' })
  findAll(
    @Query('sessionId') sessionId?: string,
    @Query('programId') programId?: string,
    @Query('date') date?: string,
    @Query('status') status?: string,
  ) {
    return this.attendanceService.findAll({ 
      sessionId, 
      programId, 
      date, 
      status: status as AttendanceStatus | undefined 
    });
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get attendance statistics', description: 'Get attendance statistics and rates' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program UUID' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Attendance statistics retrieved', schema: {
    example: {
      total: 150,
      present: 125,
      absent: 20,
      late: 5,
      excused: 0,
      attendanceRate: 86.67
    }
  }})
  getStatistics(
    @Query('programId') programId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.attendanceService.getStatistics(programId, startDate, endDate);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update attendance record', description: 'Update a single attendance record' })
  @ApiParam({ name: 'id', description: 'Attendance UUID' })
  @ApiResponse({ status: 200, description: 'Attendance updated successfully' })
  @ApiResponse({ status: 404, description: 'Attendance not found' })
  update(
    @Param('id') id: string,
    @Body() updateAttendanceDto: UpdateAttendanceDto,
    @CurrentUser() user: any,
  ) {
    return this.attendanceService.update(id, updateAttendanceDto, user.userId);
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk update attendance', description: 'Update multiple attendance records at once' })
  @ApiResponse({ status: 200, description: 'Attendance records updated successfully' })
  bulkUpdate(@Body() body: { sessionId: string; updates: Array<{ id: string; status: string }> }, @CurrentUser() user: any) {
    const updatesWithStatus = body.updates.map(update => ({
      id: update.id,
      status: update.status as AttendanceStatus
    }));
    return this.attendanceService.bulkUpdate(body.sessionId, updatesWithStatus, user.userId);
  }
}

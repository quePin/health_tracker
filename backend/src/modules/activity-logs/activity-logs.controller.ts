import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActivityLogsService } from './activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@ApiTags('Activity Logs')
@ApiBearerAuth('JWT-auth')
@Controller('activity-logs')
@UseGuards(JwtAuthGuard)
export class ActivityLogsController {
  constructor(private activityLogsService: ActivityLogsService) {}

  @Get()
  @ApiOperation({ summary: 'List all activity logs', description: 'Get system activity logs with optional filters' })
  @ApiQuery({ name: 'type', required: false, enum: ActivityType, description: 'Filter by activity type' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by user UUID' })
  @ApiQuery({ name: 'date', required: false, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Limit number of results (default: 50)' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved successfully' })
  async findAll(
    @Query('type') type?: ActivityType,
    @Query('userId') userId?: string,
    @Query('date') date?: string,
    @Query('limit') limit?: string,
  ) {
    return this.activityLogsService.findAll({
      type,
      userId,
      date,
      limit: limit ? parseInt(limit) : undefined,
    });
  }
}

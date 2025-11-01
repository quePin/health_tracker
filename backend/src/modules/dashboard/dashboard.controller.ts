import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth('JWT-auth')
@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get dashboard metrics', description: 'Get key metrics for dashboard overview' })
  @ApiResponse({ status: 200, description: 'Metrics retrieved successfully', schema: {
    example: {
      totalPrograms: 8,
      activePatients: 128,
      pendingMedications: 12,
      overdueSessions: 3
    }
  }})
  getMetrics() {
    return this.dashboardService.getMetrics();
  }

  @Get('programs-overview')
  @ApiOperation({ summary: 'Get programs overview', description: 'Get programs with patient enrollment counts' })
  @ApiResponse({ status: 200, description: 'Programs overview retrieved' })
  getProgramsOverview() {
    return this.dashboardService.getProgramsOverview();
  }

  @Get('attendance-data')
  @ApiOperation({ summary: 'Get attendance data', description: 'Get attendance summary data' })
  @ApiResponse({ status: 200, description: 'Attendance data retrieved' })
  getAttendanceData() {
    return this.dashboardService.getAttendanceData();
  }

  @Get('adherence-rate')
  @ApiOperation({ summary: 'Get adherence rate', description: 'Get medication adherence rate data' })
  @ApiResponse({ status: 200, description: 'Adherence rate data retrieved' })
  getAdherenceRate() {
    return this.dashboardService.getAdherenceRate();
  }
}

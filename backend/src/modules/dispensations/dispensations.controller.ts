import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { DispensationsService } from './dispensations.service';
import { CreateDispensationDto } from './dto/create-dispensation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/user.decorator';

@ApiTags('Dispensations')
@ApiBearerAuth('JWT-auth')
@Controller('dispensations')
@UseGuards(JwtAuthGuard)
export class DispensationsController {
  constructor(private readonly dispensationsService: DispensationsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Record medication dispensation', 
    description: 'Record a medication dispensation with automatic duplicate prevention based on frequency (daily/monthly)' 
  })
  @ApiResponse({ status: 201, description: 'Dispensation recorded successfully' })
  @ApiResponse({ status: 400, description: 'Duplicate dispensation prevented - already dispensed within frequency window' })
  @ApiResponse({ status: 404, description: 'Patient, medication, or program not found' })
  create(@Body() createDispensationDto: CreateDispensationDto, @CurrentUser() user: any) {
    return this.dispensationsService.create(createDispensationDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all dispensations', description: 'Get all medication dispensations with optional filters' })
  @ApiQuery({ name: 'patientId', required: false, description: 'Filter by patient UUID' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program UUID' })
  @ApiQuery({ name: 'medicationId', required: false, description: 'Filter by medication UUID' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date (ISO format)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date (ISO format)' })
  @ApiResponse({ status: 200, description: 'List of dispensations retrieved successfully' })
  findAll(
    @Query('patientId') patientId?: string,
    @Query('programId') programId?: string,
    @Query('medicationId') medicationId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dispensationsService.findAll({ patientId, programId, medicationId, startDate, endDate });
  }

  @Get('pending')
  @ApiOperation({ summary: 'Get pending dispensations', description: 'Get list of medications pending dispensation' })
  @ApiResponse({ status: 200, description: 'Pending dispensations retrieved' })
  getPending() {
    return this.dispensationsService.getPendingDispensations();
  }

  @Get('overdue/count')
  @ApiOperation({ summary: 'Get overdue medications count', description: 'Get count of overdue medication dispensations' })
  @ApiResponse({ status: 200, description: 'Overdue count retrieved', schema: { example: { count: 5 } } })
  getOverdueCount() {
    return this.dispensationsService.getOverdueCount();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dispensation by ID', description: 'Get detailed dispensation information' })
  @ApiParam({ name: 'id', description: 'Dispensation UUID' })
  @ApiResponse({ status: 200, description: 'Dispensation found' })
  @ApiResponse({ status: 404, description: 'Dispensation not found' })
  findOne(@Param('id') id: string) {
    return this.dispensationsService.findOne(id);
  }

  @Get('patient/:patientId/history')
  @ApiOperation({ summary: 'Get patient medication history', description: 'Get complete medication dispensation history for a patient' })
  @ApiParam({ name: 'patientId', description: 'Patient UUID' })
  @ApiResponse({ status: 200, description: 'Patient medication history retrieved' })
  getPatientHistory(@Param('patientId') patientId: string) {
    return this.dispensationsService.getPatientHistory(patientId);
  }
}

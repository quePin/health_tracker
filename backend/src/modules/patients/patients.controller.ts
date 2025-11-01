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
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { EnrollPatientDto } from './dto/enroll-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/user.decorator';

@ApiTags('Patients')
@ApiBearerAuth('JWT-auth')
@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Create new patient', description: 'Create a new patient record' })
  @ApiResponse({ status: 201, description: 'Patient created successfully' })
  create(@Body() createPatientDto: CreatePatientDto, @CurrentUser() user: any) {
    return this.patientsService.create(createPatientDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all patients', description: 'Get all patients with optional filters' })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name, ID, email, or phone' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program UUID' })
  @ApiQuery({ name: 'status', required: false, enum: ['Active', 'Inactive'] })
  @ApiResponse({ status: 200, description: 'List of patients retrieved successfully' })
  findAll(
    @Query('search') search?: string,
    @Query('programId') programId?: string,
    @Query('status') status?: string,
  ) {
    return this.patientsService.findAll({ search, programId, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient by ID', description: 'Get detailed patient information' })
  @ApiParam({ name: 'id', description: 'Patient UUID' })
  @ApiResponse({ status: 200, description: 'Patient found' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get patient statistics', description: 'Get patient statistics and progress' })
  @ApiParam({ name: 'id', description: 'Patient UUID' })
  @ApiResponse({ status: 200, description: 'Patient statistics retrieved' })
  getStats(@Param('id') id: string) {
    return this.patientsService.getPatientStats(id);
  }

  @Post(':id/enroll')
  @ApiOperation({ summary: 'Enroll patient in program', description: 'Enroll a patient in a health program' })
  @ApiParam({ name: 'id', description: 'Patient UUID' })
  @ApiResponse({ status: 200, description: 'Patient enrolled successfully' })
  @ApiResponse({ status: 400, description: 'Patient already enrolled in this program' })
  enroll(@Body() enrollPatientDto: EnrollPatientDto, @CurrentUser() user: any) {
    return this.patientsService.enroll(enrollPatientDto, user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update patient', description: 'Update patient information' })
  @ApiParam({ name: 'id', description: 'Patient UUID' })
  @ApiResponse({ status: 200, description: 'Patient updated successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  update(
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
    @CurrentUser() user: any,
  ) {
    return this.patientsService.update(id, updatePatientDto, user.userId);
  }
}

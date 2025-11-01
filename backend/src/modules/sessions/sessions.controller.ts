import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiParam } from '@nestjs/swagger';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';
import { SessionFrequency } from '../../entities/session.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/user.decorator';

@ApiTags('Sessions')
@ApiBearerAuth('JWT-auth')
@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  @ApiOperation({ summary: 'Schedule new session', description: 'Schedule a new program session' })
  @ApiResponse({ status: 201, description: 'Session scheduled successfully' })
  @ApiResponse({ status: 404, description: 'Program not found' })
  create(@Body() createSessionDto: CreateSessionDto, @CurrentUser() user: any) {
    return this.sessionsService.create(createSessionDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'List all sessions', description: 'Get all sessions with optional filters' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program UUID' })
  @ApiQuery({ name: 'frequency', required: false, enum: ['daily', 'weekly', 'monthly'] })
  @ApiQuery({ name: 'status', required: false, enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'] })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date (ISO format)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date (ISO format)' })
  @ApiResponse({ status: 200, description: 'List of sessions retrieved successfully' })
  findAll(
    @Query('programId') programId?: string,
    @Query('frequency') frequency?: string,
    @Query('status') status?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.sessionsService.findAll({ 
      programId, 
      frequency: frequency as SessionFrequency | undefined, 
      status, 
      startDate, 
      endDate 
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get session by ID', description: 'Get detailed session information with attendance' })
  @ApiParam({ name: 'id', description: 'Session UUID' })
  @ApiResponse({ status: 200, description: 'Session found' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update session', description: 'Update session information' })
  @ApiParam({ name: 'id', description: 'Session UUID' })
  @ApiResponse({ status: 200, description: 'Session updated successfully' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  update(@Param('id') id: string, @Body() updateSessionDto: UpdateSessionDto) {
    return this.sessionsService.update(id, updateSessionDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete session', description: 'Delete a scheduled session' })
  @ApiParam({ name: 'id', description: 'Session UUID' })
  @ApiResponse({ status: 200, description: 'Session deleted successfully' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  remove(@Param('id') id: string) {
    return this.sessionsService.remove(id);
  }
}

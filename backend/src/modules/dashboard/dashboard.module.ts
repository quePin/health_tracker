import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Program } from '../../entities/program.entity';
import { Patient } from '../../entities/patient.entity';
import { Dispensation } from '../../entities/dispensation.entity';
import { Session } from '../../entities/session.entity';
import { Attendance } from '../../entities/attendance.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Program,
      Patient,
      Dispensation,
      Session,
      Attendance,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}


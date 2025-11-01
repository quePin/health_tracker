import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog, ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectRepository(ActivityLog)
    private activityLogRepository: Repository<ActivityLog>,
  ) {}

  async create(
    type: ActivityType,
    description: string,
    userId: string,
    metadata?: Record<string, any>,
  ) {
    const activity = this.activityLogRepository.create({
      type,
      description,
      userId,
      metadata,
    });
    return this.activityLogRepository.save(activity);
  }

  async findAll(filters?: {
    type?: ActivityType;
    userId?: string;
    date?: string;
    limit?: number;
  }) {
    const query = this.activityLogRepository
      .createQueryBuilder('activity')
      .leftJoinAndSelect('activity.user', 'user')
      .orderBy('activity.timestamp', 'DESC');

    if (filters?.type) {
      query.andWhere('activity.type = :type', { type: filters.type });
    }

    if (filters?.userId) {
      query.andWhere('activity.userId = :userId', { userId: filters.userId });
    }

    if (filters?.date) {
      query.andWhere('DATE(activity.timestamp) = :date', { date: filters.date });
    }

    if (filters?.limit) {
      query.limit(filters.limit);
    } else {
      query.limit(50);
    }

    return query.getMany();
  }
}


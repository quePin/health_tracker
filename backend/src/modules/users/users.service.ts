import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, UserStatus } from '../../entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { ActivityType } from '../../entities/activity-log.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private activityLogsService: ActivityLogsService,
  ) {}

  async create(createUserDto: CreateUserDto, createdBy: string) {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    if (createUserDto.programIds && createUserDto.programIds.length > 0) {
      // Programs will be assigned via separate endpoint
    }

    const savedUser = await this.userRepository.save(user);

    await this.activityLogsService.create(
      ActivityType.USER,
      `Created user: ${savedUser.name}`,
      createdBy,
      { userId: savedUser.id, email: savedUser.email },
    );

    const { password: _, ...result } = savedUser;
    return result;
  }

  async findAll(search?: string) {
    const query = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.assignedPrograms', 'programs');

    if (search) {
      query.where(
        '(user.name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    return query.getMany();
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['assignedPrograms'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async update(id: string, updateUserDto: UpdateUserDto, updatedBy: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    Object.assign(user, updateUserDto);
    const savedUser = await this.userRepository.save(user);

    await this.activityLogsService.create(
      ActivityType.USER,
      `Updated user: ${savedUser.name}`,
      updatedBy,
      { userId: savedUser.id },
    );

    const { password: _, ...result } = savedUser;
    return result;
  }

  async remove(id: string, deletedBy: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.remove(user);

    await this.activityLogsService.create(
      ActivityType.USER,
      `Deleted user: ${user.name}`,
      deletedBy,
      { userId: id },
    );

    return { message: 'User deleted successfully' };
  }

  async assignPrograms(userId: string, programIds: string[]) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['assignedPrograms'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Programs will be loaded and assigned via a separate service/controller
    return user;
  }
}


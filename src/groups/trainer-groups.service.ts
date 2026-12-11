import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { policy } from '../access/project-policy.js';
import type { User } from '../users/users.model.js';
import { GroupTrainer } from './group-trainers.model.js';

// "A student of the trainer's own group", the scope "group" of access.config.ts
@Injectable()
export class TrainerGroupsService {
  constructor(
    @InjectModel(GroupTrainer) private repository: typeof GroupTrainer,
  ) {}

  async groupIds(trainerId: number): Promise<number[]> {
    const rows = await this.repository.findAll({
      where: { user_id: trainerId },
    });
    return rows.map((row) => row.group_id);
  }

  async teaches(trainerId: number, user: User): Promise<boolean> {
    return (
      policy.is('student', user.role_id) &&
      user.group_id !== null &&
      (await this.groupIds(trainerId)).includes(user.group_id)
    );
  }
}

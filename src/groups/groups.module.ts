import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../users/users.model.js';
import { GroupTrainer } from './group-trainers.model.js';
import { GroupsController } from './groups.controller.js';
import { Group } from './groups.model.js';
import { GroupsService } from './groups.service.js';
import { TrainerGroupsService } from './trainer-groups.service.js';

// Takes the User model, not UsersModule: that one imports this module
@Module({
  controllers: [GroupsController],
  providers: [GroupsService, TrainerGroupsService],
  imports: [SequelizeModule.forFeature([Group, GroupTrainer, User])],
  exports: [GroupsService, TrainerGroupsService, SequelizeModule],
})
export class GroupsModule {}

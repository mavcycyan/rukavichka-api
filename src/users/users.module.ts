import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { GroupsModule } from '../groups/groups.module.js';
import { SalaryHistory } from './salary-history.model.js';
import { UsersController } from './users.controller.js';
import { User } from './users.model.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [SequelizeModule.forFeature([User, SalaryHistory]), GroupsModule],
  exports: [UsersService],
})
export class UsersModule {}

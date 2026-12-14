import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { GroupsModule } from '../groups/groups.module.js';
import { User } from '../users/users.model.js';
import { AttendanceController } from './attendance.controller.js';
import { Attendance } from './attendance.model.js';
import { AttendanceService } from './attendance.service.js';

@Module({
  controllers: [AttendanceController],
  providers: [AttendanceService],
  imports: [SequelizeModule.forFeature([Attendance, User]), GroupsModule],
})
export class AttendanceModule {}

import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { HolidaysModule } from '../holidays/holidays.module.js';
import { User } from '../users/users.model.js';
import { StaffAbsence } from './staff-absences.model.js';
import { StaffController } from './staff.controller.js';
import { StaffService } from './staff.service.js';

@Module({
  controllers: [StaffController],
  providers: [StaffService],
  imports: [SequelizeModule.forFeature([StaffAbsence, User]), HolidaysModule],
})
export class StaffModule {}

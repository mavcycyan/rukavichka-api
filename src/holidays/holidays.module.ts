import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { HolidaysController } from './holidays.controller.js';
import { Holiday } from './holidays.model.js';
import { HolidaysService } from './holidays.service.js';

@Module({
  controllers: [HolidaysController],
  providers: [HolidaysService],
  imports: [SequelizeModule.forFeature([Holiday])],
  // working days of personnel are counted without holidays
  exports: [HolidaysService],
})
export class HolidaysModule {}

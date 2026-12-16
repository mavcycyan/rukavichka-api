import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { BusinessError } from '../common/api-response.js';
import type { CreateHolidayDto } from './dto/create-holiday.dto.js';
import { Holiday } from './holidays.model.js';

@Injectable()
export class HolidaysService {
  constructor(@InjectModel(Holiday) private repository: typeof Holiday) {}

  getAll() {
    return this.repository.findAll({ order: ['date'] });
  }

  // Dates of holidays of the year, YYYY-MM-DD
  async datesOf(year: number) {
    const holidays = await this.repository.findAll({
      attributes: ['date'],
      where: { date: { [Op.between]: [`${year}-01-01`, `${year}-12-31`] } },
    });
    return holidays.map((holiday) => holiday.date);
  }

  async create(date: string, dto: CreateHolidayDto) {
    const [holiday, created] = await this.repository.findOrCreate({
      where: { date },
      defaults: { date, name: dto.name },
    });
    if (!created) {
      throw new BusinessError(`На цю дату вже є свято: ${holiday.name}`);
    }
    return holiday;
  }

  async remove(date: string) {
    if (!(await this.repository.destroy({ where: { date } }))) {
      throw new NotFoundException('Свята не знайдено');
    }
  }
}

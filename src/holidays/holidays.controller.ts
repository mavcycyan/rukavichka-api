import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access } from '../access/access.decorators.js';
import { ok, okList } from '../common/api-response.js';
import { DatePipe } from '../common/date.pipe.js';
import { CreateHolidayDto } from './dto/create-holiday.dto.js';
import { HolidaysService } from './holidays.service.js';

@ApiTags('holidays')
@Controller('holidays')
export class HolidaysController {
  constructor(private holidaysService: HolidaysService) {}

  @Access('holiday', 'read')
  @Get()
  async getAll() {
    return okList(await this.holidaysService.getAll());
  }

  @Access('holiday', 'create')
  @Post(':date')
  async create(
    @Param('date', DatePipe) date: string,
    @Body() dto: CreateHolidayDto,
  ) {
    return ok(await this.holidaysService.create(date, dto), 'Свято додано');
  }

  @Access('holiday', 'delete')
  @Delete(':date')
  async remove(@Param('date', DatePipe) date: string) {
    await this.holidaysService.remove(date);
    return ok(null, 'Свято видалено');
  }
}

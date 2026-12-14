import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access, CurrentAccess } from '../access/access.decorators.js';
import { AccessContext } from '../access/policy.js';
import { ok, okList } from '../common/api-response.js';
import { AttendanceService } from './attendance.service.js';
import { MarkAttendanceDto } from './dto/mark-attendance.dto.js';
import { MonthQueryDto } from './dto/month-query.dto.js';
import { StudentMonthQueryDto } from './dto/student-month-query.dto.js';

@ApiTags('attendance')
@Controller('attendance')
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Access('attendance', 'list')
  @Get()
  async getMonth(
    @Query() query: StudentMonthQueryDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return okList(await this.attendanceService.getMonth(query, access));
  }

  @Access('attendance', 'stats')
  @Get('stats')
  async getStats(
    @Query() query: MonthQueryDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(await this.attendanceService.getStats(query, access));
  }

  @Access('attendance', 'update')
  @Put()
  async mark(
    @Body() dto: MarkAttendanceDto,
    @CurrentAccess() access: AccessContext,
  ) {
    const mark = await this.attendanceService.mark(dto, access);
    return ok(mark, mark ? 'Відмітку збережено' : 'Відмітку видалено');
  }
}

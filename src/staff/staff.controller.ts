import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access } from '../access/access.decorators.js';
import { ok, okList } from '../common/api-response.js';
import { IdPipe } from '../common/id.pipe.js';
import { SetAbsenceDto } from './dto/set-absence.dto.js';
import { StaffQueryDto, StaffYearDto } from './dto/staff-query.dto.js';
import { StaffService } from './staff.service.js';

@ApiTags('staff')
@Controller('staff')
export class StaffController {
  constructor(private staffService: StaffService) {}

  @Access('staff', 'read')
  @Get()
  async getRows(@Query() query: StaffQueryDto) {
    return okList(await this.staffService.getRows(query));
  }

  @Access('staff', 'read')
  @Get(':id')
  async getCard(@Param('id', IdPipe) id: number, @Query() query: StaffYearDto) {
    return ok(await this.staffService.getCard(id, query));
  }

  @Access('staff', 'update')
  @Put(':id/absences')
  async setAbsence(
    @Param('id', IdPipe) id: number,
    @Body() dto: SetAbsenceDto,
  ) {
    return ok(null, await this.staffService.setAbsence(id, dto));
  }

  // nothing is created
  @HttpCode(200)
  @Access('staff', 'update')
  @Post(':id/renew-leave')
  async renewLeave(@Param('id', IdPipe) id: number) {
    await this.staffService.renewLeave(id);
    return ok(null, 'Лікарняні та відпускні оновлено');
  }
}

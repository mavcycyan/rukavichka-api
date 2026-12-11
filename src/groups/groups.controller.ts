import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access } from '../access/access.decorators.js';
import { ok, okList } from '../common/api-response.js';
import { IdPipe } from '../common/id.pipe.js';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { GroupsQueryDto } from './dto/groups-query.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import { GroupsService } from './groups.service.js';

@ApiTags('groups')
@Controller('groups')
export class GroupsController {
  constructor(private groupsService: GroupsService) {}

  @Access('group', 'read')
  @Get()
  async getAll(@Query() query: GroupsQueryDto) {
    return okList(await this.groupsService.getAll(query));
  }

  @Access('group', 'read')
  @Get(':id')
  async getOne(@Param('id', IdPipe) id: number) {
    return ok(await this.groupsService.getOne(id));
  }

  @Access('group', 'create')
  @Post()
  async create(@Body() dto: CreateGroupDto) {
    return ok(await this.groupsService.create(dto), 'Групу створено');
  }

  @Access('group', 'update')
  @Put(':id')
  async update(@Param('id', IdPipe) id: number, @Body() dto: UpdateGroupDto) {
    return ok(
      await this.groupsService.update(id, dto ?? {}),
      'Зміни збережено',
    );
  }
}

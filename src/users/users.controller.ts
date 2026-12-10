import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access, CurrentAccess } from '../access/access.decorators.js';
import { AccessContext } from '../access/policy.js';
import { ok, okList } from '../common/api-response.js';
import { IdPipe } from '../common/id.pipe.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserActivityDto } from './dto/user-activity.dto.js';
import { UserNotesDto } from './dto/user-notes.dto.js';
import { UsersQueryDto } from './dto/users-query.dto.js';
import { UsersService } from './users.service.js';

const SAVED = 'Зміни збережено';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Access('user', 'list')
  @Get()
  async getAll(
    @Query() query: UsersQueryDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return okList(await this.usersService.getAll(query, access));
  }

  @Access('user', 'read')
  @Get(':id')
  async getOne(
    @Param('id', IdPipe) id: number,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(await this.usersService.getOne(id, access));
  }

  @Access('user', 'create')
  @Post()
  async create(
    @Body() dto: CreateUserDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(
      await this.usersService.create(dto, access),
      'Користувача створено',
    );
  }

  @Access('user', 'update')
  @Put(':id')
  async update(
    @Param('id', IdPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(await this.usersService.update(id, dto ?? {}, access), SAVED);
  }

  @Access('user', 'notes')
  @Patch(':id/notes')
  async setNotes(
    @Param('id', IdPipe) id: number,
    @Body() dto: UserNotesDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(await this.usersService.setNotes(id, dto, access), SAVED);
  }

  @Access('user', 'activity')
  @Patch(':id/activity')
  async setActivity(
    @Param('id', IdPipe) id: number,
    @Body() dto: UserActivityDto,
    @CurrentAccess() access: AccessContext,
  ) {
    return ok(await this.usersService.setActivity(id, dto, access), SAVED);
  }
}

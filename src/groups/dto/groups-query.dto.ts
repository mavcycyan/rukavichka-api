import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional } from 'class-validator';
import { GROUP_TYPES, type GroupType } from '../groups.model.js';

export class GroupsQueryDto {
  @ApiPropertyOptional({ enum: GROUP_TYPES })
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsOptional()
  @IsIn(GROUP_TYPES)
  readonly type?: GroupType;
}

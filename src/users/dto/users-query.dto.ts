import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { policy } from '../../access/project-policy.js';

const ToId = () =>
  Transform(({ value }) => (value === '' ? undefined : Number(value)));

export class UsersQueryDto {
  @ApiPropertyOptional({ type: String, example: '4,3' })
  @IsOptional()
  @Transform(({ value }) =>
    value === '' ? undefined : String(value).split(',').map(Number),
  )
  @IsIn(policy.roleIds, { each: true })
  readonly role_ids?: number[];

  @ApiPropertyOptional()
  @ToId()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly group_id?: number;

  // members of the groups of this trainer. A trainer always gets only the own groups
  @ApiPropertyOptional()
  @ToId()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly trainer_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  readonly with_inactive?: string;
}

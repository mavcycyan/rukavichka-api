import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { policy } from '../../access/project-policy.js';

export class UsersQueryDto {
  @ApiPropertyOptional({ type: String, example: '4,3' })
  @IsOptional()
  @Transform(({ value }) =>
    value === '' ? undefined : String(value).split(',').map(Number),
  )
  @IsIn(policy.roleIds, { each: true })
  readonly role_ids?: number[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiPropertyOptional({ example: '1' })
  @IsOptional()
  @IsString()
  readonly with_inactive?: string;
}

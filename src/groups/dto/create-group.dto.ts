import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsHexColor,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { GROUP_TYPES, type GroupType } from '../groups.model.js';

const MAX_INT = 2147483647;

export class CreateGroupDto {
  @ApiProperty({ example: 'Юніори' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiPropertyOptional({ example: 'juniors' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly slug?: string;

  @ApiPropertyOptional({ enum: GROUP_TYPES })
  @IsOptional()
  @IsIn(GROUP_TYPES)
  readonly type?: GroupType;

  @ApiPropertyOptional({ example: '7–11 років' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly age?: string;

  @ApiPropertyOptional({ example: 600 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  readonly monthly_fee?: number;

  @ApiPropertyOptional({ example: [3] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(MAX_INT, { each: true })
  readonly trainer_ids?: number[];

  @ApiPropertyOptional({ example: [1, 3, 5] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  readonly schedule?: number[];

  @ApiPropertyOptional({ example: '16:00–17:00' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly time?: string;

  @ApiPropertyOptional({ example: '#4dabf7' })
  @IsOptional()
  @IsHexColor()
  @MaxLength(7)
  readonly color?: string;
}

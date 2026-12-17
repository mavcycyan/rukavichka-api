import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { CONDITIONS, type Condition } from '../inventory-items.model.js';

const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class CreateItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly category_id: number;

  @ApiProperty({ example: 'Рукавички 8 oz' })
  @Trim()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiPropertyOptional({ example: 'РД-001' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(255)
  readonly number?: string;

  @ApiPropertyOptional({ example: 'Green Hill' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly manufacturer?: string;

  @ApiPropertyOptional({ enum: CONDITIONS })
  @IsOptional()
  @IsIn(CONDITIONS)
  readonly condition?: Condition;

  @ApiPropertyOptional({ example: '' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  readonly note?: string;
}

// A part of the fields, even only condition
export class UpdateItemDto extends PartialType(CreateItemDto) {}

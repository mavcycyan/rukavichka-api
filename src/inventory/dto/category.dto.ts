import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Length, MaxLength, IsOptional } from 'class-validator';

const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class CreateCategoryDto {
  @ApiProperty({ example: 'Рукавички дитячі' })
  @Trim()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiPropertyOptional({ example: '🥊' })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  readonly icon?: string;

  @ApiPropertyOptional({ example: '6–8 oz, для груп юніорів' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  readonly description?: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

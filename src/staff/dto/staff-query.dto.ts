import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class StaffYearDto {
  @ApiProperty({ example: 2026 })
  @Transform(({ value }) => (value === '' ? undefined : Number(value)))
  @IsInt()
  @Min(2000)
  @Max(2100)
  readonly year: number;
}

export class StaffQueryDto extends StaffYearDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly search?: string;
}

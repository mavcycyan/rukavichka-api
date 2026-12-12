import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

const ToNumber = () =>
  Transform(({ value }) => (value === '' ? undefined : Number(value)));

export class PaymentsQueryDto {
  @ApiProperty({ example: 2026 })
  @ToNumber()
  @IsInt()
  @Min(2000)
  @Max(2100)
  readonly year: number;

  @ApiPropertyOptional()
  @ToNumber()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly group_id?: number;

  // a student always gets only the own row
  @ApiPropertyOptional()
  @ToNumber()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly student_id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  readonly search?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export const ToNumber = () =>
  Transform(({ value }) => (value === '' ? undefined : Number(value)));

export class MonthQueryDto {
  @ApiProperty({ example: 2026 })
  @ToNumber()
  @IsInt()
  @Min(2000)
  @Max(2100)
  readonly year: number;

  @ApiProperty({ example: 9 })
  @ToNumber()
  @IsInt()
  @Min(1)
  @Max(12)
  readonly month: number;
}

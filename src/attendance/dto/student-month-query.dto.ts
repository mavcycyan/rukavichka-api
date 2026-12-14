import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { MonthQueryDto, ToNumber } from './month-query.dto.js';

export class StudentMonthQueryDto extends MonthQueryDto {
  @ApiProperty({ example: 10 })
  @ToNumber()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly student_id: number;
}

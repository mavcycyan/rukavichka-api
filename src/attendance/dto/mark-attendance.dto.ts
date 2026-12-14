import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  ATTENDANCE_STATUSES,
  type AttendanceStatus,
} from '../attendance.model.js';

export class MarkAttendanceDto {
  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  readonly student_id: number;

  @ApiProperty({ example: '2026-09-02' })
  @IsISO8601({ strict: true })
  @Length(10, 10)
  readonly date: string;

  // null removes the mark
  @ApiProperty({ enum: ATTENDANCE_STATUSES, nullable: true })
  @ValidateIf((dto: MarkAttendanceDto) => dto.status !== null)
  @IsIn(ATTENDANCE_STATUSES)
  readonly status: AttendanceStatus | null;

  @ApiPropertyOptional({ example: 'Хворів' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(1000)
  readonly note?: string;
}

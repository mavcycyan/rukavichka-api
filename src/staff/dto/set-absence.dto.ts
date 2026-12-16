import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsISO8601, Length, ValidateIf } from 'class-validator';
import { ABSENCE_TYPES, type AbsenceType } from '../staff-absences.model.js';

export class SetAbsenceDto {
  @ApiProperty({ example: '2026-07-06' })
  @IsISO8601({ strict: true })
  @Length(10, 10)
  readonly date: string;

  // null removes the mark
  @ApiProperty({ enum: ABSENCE_TYPES, nullable: true })
  @ValidateIf((dto: SetAbsenceDto) => dto.type !== null)
  @IsIn(ABSENCE_TYPES)
  readonly type: AbsenceType | null;
}

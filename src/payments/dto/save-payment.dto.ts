import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

const MAX_INT = 2147483647;

export class SavePaymentDto {
  @ApiProperty({ example: 10 })
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  readonly student_id: number;

  @ApiProperty({ example: 2026 })
  @IsInt()
  @Min(2000)
  @Max(2100)
  readonly year: number;

  @ApiProperty({ example: 9 })
  @IsInt()
  @Min(1)
  @Max(12)
  readonly month: number;

  @ApiProperty({ example: 600 })
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  readonly paid: number;

  @ApiProperty({ example: 600 })
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  readonly required: number;
}

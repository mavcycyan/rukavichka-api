import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class UserActivityDto {
  @ApiProperty({ example: 1, enum: [0, 1] })
  @IsIn([0, 1])
  readonly inactive: number;
}

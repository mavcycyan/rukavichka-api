import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class UserNotesDto {
  @ApiProperty({ example: 'Працювати над захистом' })
  @IsString()
  @MaxLength(10000)
  readonly trainer_notes: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

// No length rules: they apply when a password is set, not when it is checked
export class LoginDto {
  @ApiProperty({ example: 'director' })
  @IsString()
  readonly login: string;

  @ApiProperty({ example: 'password' })
  @IsString()
  readonly password: string;
}

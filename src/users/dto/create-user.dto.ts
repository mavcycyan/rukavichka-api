import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { policy } from '../../access/project-policy.js';

const MAX_INT = 2147483647;

const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

// Forms send '' for an empty date
const EmptyToNull = () =>
  Transform(({ value }) => (value === '' ? null : value));

export class CreateUserDto {
  @ApiProperty({ example: 'Прізвище Ім’я По батькові' })
  @Trim()
  @IsString()
  @Length(1, 255)
  readonly name: string;

  @ApiProperty({ example: 4, enum: policy.roleIds })
  @IsIn(policy.roleIds)
  readonly role_id: number;

  // for students; personnel get their group automatically
  @ApiPropertyOptional({ example: 1, type: Number, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_INT)
  readonly group_id?: number | null;

  @ApiPropertyOptional({ example: 'login' })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(255)
  readonly login?: string;

  // '' on update keeps the password. bcrypt uses only the first 72 bytes
  @ApiPropertyOptional({ example: 'password' })
  @IsOptional()
  @ValidateIf((dto: CreateUserDto) => dto.password !== '')
  @IsString()
  @Length(6, 72)
  readonly password?: string;

  @ApiPropertyOptional({ example: '2010-05-20' })
  @EmptyToNull()
  @IsOptional()
  @IsISO8601({ strict: true })
  @Length(10, 10)
  readonly birthday?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateIf((dto: CreateUserDto) => dto.email !== '')
  @IsEmail()
  @MaxLength(255)
  readonly email?: string;

  @ApiPropertyOptional({ example: '2025-09-01' })
  @EmptyToNull()
  @IsOptional()
  @IsISO8601({ strict: true })
  @Length(10, 10)
  readonly start_date?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly parent_name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly parent_phone?: string;

  @ApiPropertyOptional({ type: Number, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  readonly monthly_fee?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly fee_note?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  readonly trainer_notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  readonly position?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(366)
  readonly sick_days_per_year?: number;

  @ApiPropertyOptional({ example: 24 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(366)
  readonly vacation_days_per_year?: number;

  @ApiPropertyOptional({ example: 20000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_INT)
  readonly salary?: number | null;

  // The month the new salary starts from. A new user gets it from start_date
  @ApiPropertyOptional({ example: '2026-01' })
  @EmptyToNull()
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
  readonly salary_from?: string | null;
}

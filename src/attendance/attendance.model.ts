import { ApiProperty } from '@nestjs/swagger';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from '../users/users.model.js';

export const ATTENDANCE_STATUSES = [
  'present',
  'absent',
  'absent_no_reason',
] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

// One mark of a student for a day
@Table({
  tableName: 'attendance',
  timestamps: false,
  indexes: [{ unique: true, fields: ['student_id', 'date'] }],
})
export class Attendance extends Model<Attendance, Partial<Attendance>> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 10 })
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  student_id: number;

  @BelongsTo(() => User, { onDelete: 'CASCADE' })
  student?: User;

  @ApiProperty({ example: '2026-09-02' })
  @Column({ type: DataType.DATEONLY, allowNull: false })
  date: string;

  @ApiProperty({ example: 'present', enum: ATTENDANCE_STATUSES })
  @Column({ type: DataType.STRING(20), allowNull: false })
  status: AttendanceStatus;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING(1000), allowNull: false, defaultValue: '' })
  note: string;
}

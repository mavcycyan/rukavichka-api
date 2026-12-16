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

export const ABSENCE_TYPES = ['unpaid', 'sick', 'vacation'] as const;
export type AbsenceType = (typeof ABSENCE_TYPES)[number];

// A day an employee was away: unpaid leave, sick leave or vacation
@Table({
  tableName: 'staff_absences',
  timestamps: false,
  indexes: [{ unique: true, fields: ['user_id', 'date'] }],
})
export class StaffAbsence extends Model<StaffAbsence, Partial<StaffAbsence>> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 2 })
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  user_id: number;

  @BelongsTo(() => User, { onDelete: 'CASCADE' })
  user?: User;

  @ApiProperty({ example: '2026-07-06' })
  @Column({ type: DataType.DATEONLY, allowNull: false })
  date: string;

  @ApiProperty({ example: 'vacation', enum: ABSENCE_TYPES })
  @Column({ type: DataType.STRING(20), allowNull: false })
  type: AbsenceType;
}

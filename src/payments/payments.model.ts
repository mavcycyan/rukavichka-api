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

// What a student paid for a month and what was due
@Table({
  tableName: 'payments',
  timestamps: false,
  indexes: [{ unique: true, fields: ['student_id', 'year', 'month'] }],
})
export class Payment extends Model<Payment, Partial<Payment>> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 10 })
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  student_id: number;

  @BelongsTo(() => User, { onDelete: 'CASCADE' })
  student?: User;

  @ApiProperty({ example: 2026 })
  @Column({ type: DataType.SMALLINT, allowNull: false })
  year: number;

  @ApiProperty({ example: 9, minimum: 1, maximum: 12 })
  @Column({ type: DataType.SMALLINT, allowNull: false })
  month: number;

  @ApiProperty({ example: 600 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  paid: number;

  @ApiProperty({ example: 600 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  required: number;
}

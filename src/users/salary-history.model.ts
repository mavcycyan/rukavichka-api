import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from './users.model.js';

// The salary from this month on, until the next record
@Table({
  tableName: 'salary_history',
  timestamps: false,
  indexes: [{ unique: true, fields: ['user_id', 'from_month'] }],
})
export class SalaryHistory extends Model<
  SalaryHistory,
  Partial<SalaryHistory>
> {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false })
  user_id: number;

  @ApiProperty({ name: 'from', example: '2026-01' })
  @Column({ type: DataType.CHAR(7), allowNull: false })
  from_month: string;

  @ApiProperty({ example: 20000 })
  @Column({ type: DataType.INTEGER, allowNull: false })
  amount: number;

  toJSON(): object {
    return { from: this.from_month, amount: this.amount };
  }
}

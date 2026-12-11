import { ApiProperty } from '@nestjs/swagger';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { User } from '../users/users.model.js';
import { GroupTrainer } from './group-trainers.model.js';

export const GROUP_TYPES = ['students', 'staff'] as const;
export type GroupType = (typeof GROUP_TYPES)[number];

@Table({ tableName: 'groups', timestamps: false })
export class Group extends Model<Group, Partial<Group>> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 'Юніори' })
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @ApiProperty({ example: 'juniors' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  slug: string;

  @ApiProperty({ example: 'students', enum: GROUP_TYPES })
  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'students',
  })
  type: GroupType;

  @ApiProperty({ example: '7–11 років' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  age: string;

  @ApiProperty({ example: 600 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  monthly_fee: number;

  // 1 is Monday, 7 is Sunday
  @ApiProperty({ example: [1, 3, 5] })
  @Column({
    type: DataType.ARRAY(DataType.INTEGER),
    allowNull: false,
    defaultValue: [],
  })
  schedule: number[];

  @ApiProperty({ example: '16:00–17:00' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  time: string;

  @ApiProperty({ example: '#4dabf7' })
  @Column({
    type: DataType.STRING(7),
    allowNull: false,
    defaultValue: '#d62f3c',
  })
  color: string;

  @HasMany(() => GroupTrainer, { onDelete: 'CASCADE' })
  trainers?: GroupTrainer[];

  @HasMany(() => User, { onDelete: 'SET NULL' })
  members?: User[];
}

import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from '../users/users.model.js';
import { Group } from './groups.model.js';

@Table({ tableName: 'group_trainers', timestamps: false })
export class GroupTrainer extends Model<GroupTrainer, Partial<GroupTrainer>> {
  @ForeignKey(() => Group)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  group_id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, primaryKey: true })
  user_id: number;
}

import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import {
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { policy } from '../access/project-policy.js';
import { GroupTrainer } from '../groups/group-trainers.model.js';
import { Group } from '../groups/groups.model.js';
import { SalaryHistory } from './salary-history.model.js';

// Column names are the names of the API fields
@Table({ tableName: 'users', timestamps: false })
export class User extends Model<User, Partial<User>> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 'Прізвище Ім’я По батькові' })
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  // null and not '': an empty login would not be unique
  @ApiProperty({ example: 'login' })
  @Column({ type: DataType.STRING, unique: true, allowNull: true })
  login: string | null;

  @ApiHideProperty()
  @Column({ type: DataType.STRING, allowNull: true })
  password_hash: string | null;

  // Goes up when the password changes, which logs the user out everywhere
  @ApiHideProperty()
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  token_version: number;

  @ApiProperty({ example: 4, enum: policy.roleIds })
  @Column({ type: DataType.SMALLINT, allowNull: false })
  role_id: number;

  // personnel: always the group of the type "staff"
  @ApiProperty({ example: 1, type: Number, nullable: true })
  @ForeignKey(() => Group)
  @Column({ type: DataType.INTEGER, allowNull: true })
  group_id: number | null;

  @ApiProperty({ example: '2010-05-20' })
  @Column({ type: DataType.DATEONLY, allowNull: true })
  birthday: string | null;

  @ApiProperty({ example: '+380000000000' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  phone: string;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  address: string;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  email: string;

  @ApiProperty({ example: 0, enum: [0, 1] })
  @Column({ type: DataType.SMALLINT, allowNull: false, defaultValue: 0 })
  inactive: number;

  @ApiProperty({ example: '2025-09-01' })
  @Column({ type: DataType.DATEONLY, allowNull: true })
  start_date: string | null;

  // students

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  parent_name: string;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  parent_phone: string;

  // null: the fee of the group
  @ApiProperty({ example: null, type: Number, nullable: true })
  @Column({ type: DataType.INTEGER, allowNull: true })
  monthly_fee: number | null;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  fee_note: string;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' })
  trainer_notes: string;

  // personnel

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  position: string;

  @ApiProperty({ example: 10 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  sick_days_per_year: number;

  @ApiProperty({ example: 24 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  vacation_days_per_year: number;

  @ApiProperty({ example: 10 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  sick_days_left: number;

  @ApiProperty({ example: 24 })
  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  vacation_days_left: number;

  @ApiProperty({ example: '2025-09-01' })
  @Column({ type: DataType.DATEONLY, allowNull: true })
  leave_renewed_at: string | null;

  @ApiProperty({ type: () => [SalaryHistory] })
  @HasMany(() => SalaryHistory, { onDelete: 'CASCADE' })
  salary_history?: SalaryHistory[];

  @HasMany(() => GroupTrainer, { onDelete: 'CASCADE' })
  taught_groups?: GroupTrainer[];

  get canLogIn(): boolean {
    return this.inactive === 0 && !policy.is('neverLogsIn', this.role_id);
  }

  // Internal fields stay inside, empty fields are '' as the front end expects
  toJSON(): object {
    const { password_hash, token_version, ...user } =
      super.toJSON() as Partial<User>;
    return {
      ...user,
      login: user.login ?? '',
      birthday: user.birthday ?? '',
      start_date: user.start_date ?? '',
      leave_renewed_at: user.leave_renewed_at ?? '',
      // nested models are plain here, their own toJSON is not called
      salary_history: this.salary_history?.map((item) => item.toJSON()),
    };
  }
}

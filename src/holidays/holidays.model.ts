import { ApiProperty } from '@nestjs/swagger';
import { Column, DataType, Model, Table } from 'sequelize-typescript';

// A day without classes and work
@Table({ tableName: 'holidays', timestamps: false })
export class Holiday extends Model<Holiday, Partial<Holiday>> {
  @ApiProperty({ example: '2026-01-01' })
  @Column({ type: DataType.DATEONLY, primaryKey: true })
  date: string;

  @ApiProperty({ example: 'Новий рік' })
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;
}

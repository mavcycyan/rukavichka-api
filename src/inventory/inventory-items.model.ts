import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { InventoryCategory } from './inventory-categories.model.js';

export const CONDITIONS = ['new', 'good', 'service', 'replace'] as const;
export type Condition = (typeof CONDITIONS)[number];

@Table({ tableName: 'inventory_items', timestamps: false })
export class InventoryItem extends Model<
  InventoryItem,
  Partial<InventoryItem>
> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 1 })
  // the type of a property pointing back would load the two models in a circle
  @ForeignKey(() => InventoryCategory)
  @Column({ type: DataType.INTEGER, allowNull: false })
  category_id: number;

  @ApiProperty({ example: 'Рукавички 8 oz' })
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  // inventory number written on the item
  @ApiProperty({ example: 'РД-001' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  number: string;

  @ApiProperty({ example: 'Green Hill' })
  @Column({ type: DataType.STRING, allowNull: false, defaultValue: '' })
  manufacturer: string;

  @ApiProperty({ example: 'good', enum: CONDITIONS })
  @Column({ type: DataType.STRING(20), allowNull: false, defaultValue: 'new' })
  condition: Condition;

  @ApiProperty({ example: '' })
  @Column({ type: DataType.STRING(1000), allowNull: false, defaultValue: '' })
  note: string;
}

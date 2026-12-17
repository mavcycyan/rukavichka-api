import { ApiProperty } from '@nestjs/swagger';
import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { InventoryItem } from './inventory-items.model.js';

@Table({ tableName: 'inventory_categories', timestamps: false })
export class InventoryCategory extends Model<
  InventoryCategory,
  Partial<InventoryCategory>
> {
  @ApiProperty({ example: 1 })
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  id: number;

  @ApiProperty({ example: 'Рукавички дитячі' })
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  // an emoji
  @ApiProperty({ example: '🥊' })
  @Column({ type: DataType.STRING(32), allowNull: false, defaultValue: '🥊' })
  icon: string;

  @ApiProperty({ example: '6–8 oz, для груп юніорів' })
  @Column({ type: DataType.STRING(1000), allowNull: false, defaultValue: '' })
  description: string;

  @HasMany(() => InventoryItem, { onDelete: 'CASCADE' })
  items?: InventoryItem[];
}

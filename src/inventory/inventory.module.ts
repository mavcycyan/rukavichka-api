import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { InventoryCategory } from './inventory-categories.model.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryItem } from './inventory-items.model.js';
import { InventoryService } from './inventory.service.js';

@Module({
  controllers: [InventoryController],
  providers: [InventoryService],
  imports: [SequelizeModule.forFeature([InventoryCategory, InventoryItem])],
})
export class InventoryModule {}

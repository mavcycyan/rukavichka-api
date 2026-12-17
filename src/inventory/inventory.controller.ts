import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Access } from '../access/access.decorators.js';
import { ok, okList } from '../common/api-response.js';
import { IdPipe } from '../common/id.pipe.js';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto.js';
import { CreateItemDto, UpdateItemDto } from './dto/item.dto.js';
import { InventoryService } from './inventory.service.js';

const CATEGORY_SAVED = 'Категорію збережено';
const ITEM_SAVED = 'Збережено';

@ApiTags('inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Access('inventory', 'read')
  @Get('categories')
  async getCategories() {
    return okList(await this.inventoryService.getCategories());
  }

  @Access('inventory', 'read')
  @Get('categories/:id')
  async getCategory(@Param('id', IdPipe) id: number) {
    return ok(await this.inventoryService.getCategory(id));
  }

  @Access('inventory', 'create')
  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto) {
    return ok(await this.inventoryService.createCategory(dto), CATEGORY_SAVED);
  }

  @Access('inventory', 'update')
  @Put('categories/:id')
  async updateCategory(
    @Param('id', IdPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ) {
    return ok(
      await this.inventoryService.updateCategory(id, dto ?? {}),
      CATEGORY_SAVED,
    );
  }

  @Access('inventory', 'delete')
  @Delete('categories/:id')
  async removeCategory(@Param('id', IdPipe) id: number) {
    await this.inventoryService.removeCategory(id);
    return ok(null, 'Категорію видалено');
  }

  @Access('inventory', 'read')
  @Get('categories/:id/items')
  async getItems(@Param('id', IdPipe) id: number) {
    return okList(await this.inventoryService.getItems(id));
  }

  @Access('inventory', 'create')
  @Post('items')
  async createItem(@Body() dto: CreateItemDto) {
    return ok(await this.inventoryService.createItem(dto), ITEM_SAVED);
  }

  @Access('inventory', 'update')
  @Put('items/:id')
  async updateItem(
    @Param('id', IdPipe) id: number,
    @Body() dto: UpdateItemDto,
  ) {
    return ok(
      await this.inventoryService.updateItem(id, dto ?? {}),
      ITEM_SAVED,
    );
  }

  @Access('inventory', 'delete')
  @Delete('items/:id')
  async removeItem(@Param('id', IdPipe) id: number) {
    await this.inventoryService.removeItem(id);
    return ok(null, 'Елемент видалено');
  }
}

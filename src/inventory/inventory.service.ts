import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { col, fn, literal } from 'sequelize';
import type {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/category.dto.js';
import type { CreateItemDto, UpdateItemDto } from './dto/item.dto.js';
import { InventoryCategory } from './inventory-categories.model.js';
import {
  type Condition,
  CONDITIONS,
  InventoryItem,
} from './inventory-items.model.js';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(InventoryCategory)
    private categoryRepository: typeof InventoryCategory,
    @InjectModel(InventoryItem) private itemRepository: typeof InventoryItem,
  ) {}

  async getCategories() {
    const categories = await this.categoryRepository.findAll({ order: ['id'] });
    return this.withStats(categories);
  }

  async getCategory(id: number) {
    const [category] = await this.withStats([await this.findCategory(id)]);
    return category;
  }

  async createCategory(dto: CreateCategoryDto) {
    const category = await this.categoryRepository.create(dto);
    return this.getCategory(category.id);
  }

  // Only the sent fields change
  async updateCategory(id: number, dto: UpdateCategoryDto) {
    await (await this.findCategory(id)).update(dto);
    return this.getCategory(id);
  }

  // Items go with it: the foreign key cascades
  async removeCategory(id: number) {
    await (await this.findCategory(id)).destroy();
  }

  async getItems(categoryId: number) {
    await this.findCategory(categoryId);
    return this.itemRepository.findAll({
      where: { category_id: categoryId },
      order: [literal('"number" COLLATE "uk-x-icu"'), 'id'],
    });
  }

  async createItem(dto: CreateItemDto) {
    await this.assertCategory(dto.category_id);
    return this.itemRepository.create(dto);
  }

  async updateItem(id: number, dto: UpdateItemDto) {
    const item = await this.findItem(id);
    if (dto.category_id !== undefined) {
      await this.assertCategory(dto.category_id);
    }
    return item.update(dto);
  }

  async removeItem(id: number) {
    await (await this.findItem(id)).destroy();
  }

  private async findCategory(id: number) {
    const category = await this.categoryRepository.findByPk(id);
    if (!category) {
      throw new NotFoundException('Категорію не знайдено');
    }
    return category;
  }

  private async findItem(id: number) {
    const item = await this.itemRepository.findByPk(id);
    if (!item) {
      throw new NotFoundException('Елемент не знайдено');
    }
    return item;
  }

  private async assertCategory(id: number) {
    if (!(await this.categoryRepository.count({ where: { id } }))) {
      throw new BadRequestException('Такої категорії немає');
    }
  }

  // total and the number of items in every condition, in one query for the whole list
  private async withStats(categories: InventoryCategory[]) {
    const counts = (await this.itemRepository.findAll({
      attributes: [
        'category_id',
        'condition',
        [fn('COUNT', col('id')), 'count'],
      ],
      where: { category_id: categories.map((category) => category.id) },
      group: ['category_id', 'condition'],
      raw: true,
    })) as unknown as {
      category_id: number;
      condition: Condition;
      count: string;
    }[];

    return categories.map((category) => {
      const conditions = Object.fromEntries(
        CONDITIONS.map((name) => [name, 0]),
      ) as Record<Condition, number>;
      for (const row of counts) {
        if (row.category_id === category.id) {
          conditions[row.condition] = Number(row.count);
        }
      }
      return {
        ...(category.toJSON() as object),
        total: Object.values(conditions).reduce((sum, n) => sum + n, 0),
        conditions,
      };
    });
  }
}

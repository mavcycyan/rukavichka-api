import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import type { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { policy } from '../access/project-policy.js';
import { BusinessError } from '../common/api-response.js';
import { User } from '../users/users.model.js';
import type { CreateGroupDto } from './dto/create-group.dto.js';
import type { GroupsQueryDto } from './dto/groups-query.dto.js';
import type { UpdateGroupDto } from './dto/update-group.dto.js';
import { GroupTrainer } from './group-trainers.model.js';
import { Group } from './groups.model.js';

@Injectable()
export class GroupsService {
  constructor(
    @InjectModel(Group) private groupRepository: typeof Group,
    @InjectModel(GroupTrainer) private trainerRepository: typeof GroupTrainer,
    @InjectModel(User) private userRepository: typeof User,
    @InjectConnection() private sequelize: Sequelize,
  ) {}

  async getAll(query: GroupsQueryDto) {
    const groups = await this.groupRepository.findAll({
      where: query.type ? { type: query.type } : {},
      order: ['id'],
    });
    return this.withStats(groups);
  }

  async getOne(id: number) {
    const [group] = await this.withStats([await this.find(id)]);
    return group;
  }

  async create(dto: CreateGroupDto) {
    const { trainer_ids = [], ...fields } = dto;
    await this.assertTrainers(trainer_ids);

    const id = await this.sequelize.transaction(async (transaction) => {
      const group = await this.groupRepository.create(fields, { transaction });
      await this.setTrainers(group.id, trainer_ids, transaction);
      // personnel created before there was a group for them
      if (group.type === 'staff') {
        await this.userRepository.update(
          { group_id: group.id },
          {
            where: { role_id: policy.ids('personnel'), group_id: null },
            transaction,
          },
        );
      }
      return group.id;
    });
    return this.getOne(id);
  }

  // Only the sent fields change
  async update(id: number, dto: UpdateGroupDto) {
    const group = await this.find(id);
    const { trainer_ids, ...fields } = dto;
    if (trainer_ids) {
      await this.assertTrainers(trainer_ids);
    }
    // otherwise students would end up in the group of personnel or the other way round
    if (
      fields.type &&
      fields.type !== group.type &&
      (await this.userRepository.count({ where: { group_id: id } }))
    ) {
      throw new BusinessError('Не можна змінити тип групи, у якій є учасники');
    }

    await this.sequelize.transaction(async (transaction) => {
      await group.update(fields, { transaction });
      if (trainer_ids) {
        await this.setTrainers(id, trainer_ids, transaction);
      }
    });
    return this.getOne(id);
  }

  private async find(id: number) {
    const group = await this.groupRepository.findByPk(id);
    if (!group) {
      throw new NotFoundException('Групу не знайдено');
    }
    return group;
  }

  private async assertTrainers(ids: number[]) {
    const found = await this.userRepository.count({
      where: { id: ids, role_id: policy.ids('trainer') },
    });
    if (found !== ids.length) {
      throw new BadRequestException('Тренером групи може бути лише тренер');
    }
  }

  private async setTrainers(
    group_id: number,
    ids: number[],
    transaction: Transaction,
  ) {
    await this.trainerRepository.destroy({ where: { group_id }, transaction });
    await this.trainerRepository.bulkCreate(
      ids.map((user_id) => ({ group_id, user_id })),
      { transaction },
    );
  }

  // The same number of queries for one group and for the whole list
  private async withStats(groups: Group[]) {
    const group_id = groups.map((group) => group.id);
    const links = await this.trainerRepository.findAll({
      where: { group_id },
      order: ['user_id'],
    });
    const [members, trainers] = await Promise.all([
      this.userRepository.findAll({
        attributes: ['id', 'group_id'],
        where: { group_id, inactive: 0 },
      }),
      this.userRepository.findAll({
        attributes: ['id', 'name'],
        where: { id: links.map((link) => link.user_id) },
      }),
    ]);
    const names = new Map(trainers.map((user) => [user.id, user.name]));

    return groups.map((group) => {
      const trainer_ids = links
        .filter((link) => link.group_id === group.id)
        .map((link) => link.user_id);
      return {
        ...(group.toJSON() as object),
        trainer_ids,
        members_count: members.filter((user) => user.group_id === group.id)
          .length,
        trainers_names: trainer_ids.map((id) => names.get(id)).join(', '),
      };
    });
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcryptjs';
import { literal, Op, type Transaction, type WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { AccessContext } from '../access/policy.js';
import { policy } from '../access/project-policy.js';
import { BusinessError } from '../common/api-response.js';
import { monthOf, today } from '../common/dates.js';
import { contains } from '../common/search.js';
import { GroupTrainer } from '../groups/group-trainers.model.js';
import { Group } from '../groups/groups.model.js';
import { TrainerGroupsService } from '../groups/trainer-groups.service.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import type { UserActivityDto } from './dto/user-activity.dto.js';
import type { UserNotesDto } from './dto/user-notes.dto.js';
import type { UsersQueryDto } from './dto/users-query.dto.js';
import { SalaryHistory } from './salary-history.model.js';
import { User } from './users.model.js';

const HASH_ROUNDS = 10;
const SALARY_FIELDS = ['salary', 'salary_from'];

const withSalary = {
  include: [{ model: SalaryHistory, separate: true, order: ['from_month'] }],
};

@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User) private userRepository: typeof User,
    @InjectModel(SalaryHistory) private salaryRepository: typeof SalaryHistory,
    @InjectModel(Group) private groupRepository: typeof Group,
    @InjectModel(GroupTrainer) private trainerRepository: typeof GroupTrainer,
    @InjectConnection() private sequelize: Sequelize,
    private trainerGroups: TrainerGroupsService,
    private config: ConfigService,
  ) {}

  // The first user with full access: only superRole can give superRole
  async onApplicationBootstrap() {
    const login = this.config.get<string>('ADMIN_LOGIN');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    const role_id = policy.superId;
    if (
      !login ||
      !password ||
      (await this.userRepository.count({ where: { role_id } }))
    ) {
      return;
    }
    if (await this.findByLogin(login)) {
      this.logger.warn(`ADMIN_LOGIN ${login} belongs to another user`);
      return;
    }
    const system = new AccessContext(policy, { id: 0, role_id }, 'all');
    await this.create(
      { name: 'Адміністратор', login, password, role_id },
      system,
    );
    this.logger.log(`User ${login} created`);
  }

  async getAll(query: UsersQueryDto, access: AccessContext) {
    const where: WhereOptions[] = [await this.scopeWhere(access)];
    if (query.role_ids) {
      where.push({ role_id: query.role_ids });
    }
    if (query.group_id) {
      where.push({ group_id: query.group_id });
    }
    if (query.trainer_id && access.scope !== 'group') {
      where.push({
        group_id: await this.trainerGroups.groupIds(query.trainer_id),
      });
    }
    if (query.with_inactive !== '1') {
      where.push({ inactive: 0 });
    }
    if (query.search?.trim()) {
      where.push(contains('name', query.search.trim()));
    }
    return this.userRepository.findAll({
      ...withSalary,
      where: { [Op.and]: where },
      // the Ukrainian alphabet, whatever the locale of the database is
      order: [literal('"User"."name" COLLATE "uk-x-icu"'), 'id'],
    });
  }

  async getOne(id: number, access: AccessContext) {
    const user = await this.getById(id);
    if (!(await this.canSee(user, access))) {
      throw new ForbiddenException();
    }
    return user;
  }

  async getById(id: number) {
    const user = await this.userRepository.findByPk(id, withSalary);
    if (!user) {
      throw new NotFoundException('Користувача не знайдено');
    }
    return user;
  }

  async create(dto: CreateUserDto, access: AccessContext) {
    this.guardSuperRole(access, dto.role_id);
    const { login, password, salary, salary_from, ...fields } = dto;
    const credentials = await this.credentials(dto.role_id, login, password);
    const group_id = await this.groupFor(dto.role_id, dto.group_id);

    const id = await this.sequelize.transaction(async (transaction) => {
      const user = this.userRepository.build({
        ...fields,
        ...credentials,
        group_id,
      });
      if (policy.is('personnel', user.role_id)) {
        user.start_date ??= today();
        this.startLeave(user, user.start_date);
      }
      await user.save({ transaction });
      if (policy.is('personnel', user.role_id)) {
        await this.salaryRepository.create(
          {
            user_id: user.id,
            from_month: monthOf(user.start_date!),
            amount: salary ?? 0,
          },
          { transaction },
        );
      }
      return user.id;
    });
    return this.getById(id);
  }

  // Only the sent fields change
  async update(id: number, dto: UpdateUserDto, access: AccessContext) {
    const user = await this.getById(id);
    const role_id = dto.role_id ?? user.role_id;
    this.guardSuperRole(access, user.role_id, role_id);
    this.guardSalaryOnly(access, user, dto);
    if (user.id === access.userId && role_id !== user.role_id) {
      throw new BusinessError('Не можна змінити власну роль');
    }
    const { login, password, salary, salary_from, ...fields } = dto;
    if (salary != null) {
      this.assertSalaryMonth(salary_from);
    }
    const credentials = await this.credentials(role_id, login, password, user);
    const group_id = await this.groupFor(role_id, dto.group_id, user);

    await this.sequelize.transaction(async (transaction) => {
      user.set({ ...fields, role_id, ...credentials, group_id });
      if (policy.is('personnel', role_id) && !user.leave_renewed_at) {
        this.startLeave(user, today());
      }
      await user.save({ transaction });
      if (!policy.is('trainer', role_id)) {
        await this.trainerRepository.destroy({
          where: { user_id: user.id },
          transaction,
        });
      }
      if (policy.is('personnel', role_id) && salary != null) {
        await this.setSalary(user.id, salary, salary_from!, transaction);
      }
    });
    return this.getById(id);
  }

  async setNotes(id: number, dto: UserNotesDto, access: AccessContext) {
    const user = await this.getOne(id, access);
    this.guardSuperRole(access, user.role_id);
    return user.update({ trainer_notes: dto.trainer_notes });
  }

  async setActivity(id: number, dto: UserActivityDto, access: AccessContext) {
    const user = await this.getOne(id, access);
    this.guardSuperRole(access, user.role_id);
    if (user.id === access.userId && dto.inactive) {
      throw new BusinessError('Не можна деактивувати самого себе');
    }
    return user.update({ inactive: dto.inactive });
  }

  // An empty login belongs to those who don't log in
  async findByLogin(login: string) {
    const value = login.trim();
    return value
      ? this.userRepository.findOne({ where: { login: value } })
      : null;
  }

  // Runs on every request with a token
  findForAuth(id: number) {
    return this.userRepository.findByPk(id);
  }

  // Scopes of access.config.ts. A scope that is not listed here gives nothing
  private async scopeWhere(access: AccessContext): Promise<WhereOptions> {
    switch (access.scope) {
      case 'all':
        return {};
      case 'group':
        return {
          role_id: policy.ids('student'),
          group_id: await this.trainerGroups.groupIds(access.userId),
        };
      case 'students':
        return { role_id: policy.ids('student') };
      default:
        throw new ForbiddenException();
    }
  }

  private async canSee(user: User, access: AccessContext): Promise<boolean> {
    switch (access.scope) {
      case 'all':
        return true;
      case 'self':
        return user.id === access.userId;
      case 'group':
        return this.trainerGroups.teaches(access.userId, user);
      case 'members':
        return (
          policy.is('student', user.role_id) ||
          policy.is('personnel', user.role_id)
        );
      default:
        return false;
    }
  }

  // Whoever may manage users still can't give superRole or touch those who have it
  private guardSuperRole(access: AccessContext, ...roleIds: number[]) {
    if (!access.isSuper && roleIds.some((id) => policy.isSuper(id))) {
      throw new ForbiddenException();
    }
  }

  private guardSalaryOnly(
    access: AccessContext,
    user: User,
    dto: UpdateUserDto,
  ) {
    if (access.scope === 'all') {
      return;
    }
    const sent = Object.entries(dto).filter(([, value]) => value !== undefined);
    if (
      access.scope !== 'salary' ||
      !policy.is('personnel', user.role_id) ||
      sent.some(([field]) => !SALARY_FIELDS.includes(field))
    ) {
      throw new ForbiddenException();
    }
  }

  // The group after the change. undefined means it was not sent
  private async groupFor(
    roleId: number,
    groupId: number | null | undefined,
    user?: User,
  ): Promise<number | null> {
    if (policy.is('personnel', roleId)) {
      const group = await this.groupRepository.findOne({
        where: { type: 'staff' },
        order: ['id'],
      });
      return group?.id ?? null;
    }
    if (!policy.is('student', roleId)) {
      return null;
    }
    if (groupId === undefined) {
      return user && policy.is('student', user.role_id) ? user.group_id : null;
    }
    if (
      groupId !== null &&
      !(await this.groupRepository.count({
        where: { id: groupId, type: 'students' },
      }))
    ) {
      throw new BadRequestException('Такої групи учнів немає');
    }
    return groupId;
  }

  // Login and password after the change: what is sent, otherwise what the user has now
  private async credentials(
    roleId: number,
    login: string | undefined,
    password: string | undefined,
    user?: User,
  ): Promise<Partial<User>> {
    if (policy.is('neverLogsIn', roleId)) {
      return { login: null, password_hash: null };
    }
    const newLogin = (login ?? user?.login) || null;
    const owner = newLogin && (await this.findByLogin(newLogin));
    if (owner && owner.id !== user?.id) {
      throw new BusinessError('Такий логін уже зайнятий');
    }
    if (
      policy.is('mustLogIn', roleId) &&
      (!newLogin || !(password || user?.password_hash))
    ) {
      throw new BusinessError('Вкажіть логін і пароль');
    }
    return {
      login: newLogin,
      ...(password
        ? {
            password_hash: await bcrypt.hash(password, HASH_ROUNDS),
            token_version: (user?.token_version ?? 0) + 1,
          }
        : {}),
    };
  }

  // The first working year begins with full balances
  private startLeave(user: User, date: string) {
    user.sick_days_left = user.sick_days_per_year;
    user.vacation_days_left = user.vacation_days_per_year;
    user.leave_renewed_at = date;
  }

  private assertSalaryMonth(from: string | null | undefined) {
    if (!from || from < monthOf(today())) {
      throw new BadRequestException(
        'Зарплату можна змінити лише з поточного або наступних місяців',
      );
    }
  }

  // Months before `from` never change
  private async setSalary(
    user_id: number,
    amount: number,
    from: string,
    transaction: Transaction,
  ) {
    await this.salaryRepository.destroy({
      where: { user_id, from_month: { [Op.gte]: from } },
      transaction,
    });
    const last = await this.salaryRepository.findOne({
      where: { user_id },
      order: [['from_month', 'DESC']],
      transaction,
    });
    if (last?.amount !== amount) {
      await this.salaryRepository.create(
        { user_id, from_month: from, amount },
        { transaction },
      );
    }
  }
}

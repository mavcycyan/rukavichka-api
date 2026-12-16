import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { literal, Op, type Transaction, type WhereOptions } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { policy } from '../access/project-policy.js';
import { BusinessError } from '../common/api-response.js';
import { today } from '../common/dates.js';
import { contains } from '../common/search.js';
import { HolidaysService } from '../holidays/holidays.service.js';
import { SalaryHistory } from '../users/salary-history.model.js';
import { User } from '../users/users.model.js';
import type { SetAbsenceDto } from './dto/set-absence.dto.js';
import type { StaffQueryDto, StaffYearDto } from './dto/staff-query.dto.js';
import { type AbsenceType, StaffAbsence } from './staff-absences.model.js';
import {
  buildSalaryCells,
  needsLeaveRenewal,
  salaryFor,
  workYearStart,
} from './staff-salary.js';

const LIMIT_NAMES = { sick: 'Лікарняний', vacation: 'Відпустка' };
const BALANCES = {
  sick: 'sick_days_left',
  vacation: 'vacation_days_left',
} as const;

const withSalary = {
  include: [{ model: SalaryHistory, separate: true, order: ['from_month'] }],
};

@Injectable()
export class StaffService {
  constructor(
    @InjectModel(User) private userRepository: typeof User,
    @InjectModel(StaffAbsence) private absenceRepository: typeof StaffAbsence,
    @InjectConnection() private sequelize: Sequelize,
    private holidaysService: HolidaysService,
  ) {}

  // Active personnel with 12 salary months each
  async getRows(query: StaffQueryDto) {
    const where: WhereOptions[] = [
      { role_id: policy.ids('personnel'), inactive: 0 },
    ];
    if (query.search?.trim()) {
      where.push(contains('name', query.search.trim()));
    }
    const users = await this.userRepository.findAll({
      ...withSalary,
      where: { [Op.and]: where },
      order: ['role_id', literal('"User"."name" COLLATE "uk-x-icu"'), 'id'],
    });
    const [absences, holidays] = await Promise.all([
      this.absenceRepository.findAll({
        where: {
          user_id: users.map((user) => user.id),
          ...this.yearDates(query.year),
        },
      }),
      this.holidaysService.datesOf(query.year),
    ]);
    return users.map((user) =>
      this.summary(
        user,
        query.year,
        absences.filter((item) => item.user_id === user.id),
        holidays,
      ),
    );
  }

  async getCard(id: number, query: StaffYearDto) {
    const user = await this.find(id);
    const [absences, holidays] = await Promise.all([
      this.absenceRepository.findAll({
        where: { user_id: id },
        order: ['date'],
      }),
      this.holidaysService.datesOf(query.year),
    ]);
    const year = String(query.year);
    return {
      ...this.summary(
        user,
        query.year,
        absences.filter((item) => item.date.startsWith(year)),
        holidays,
      ),
      work_year_start: workYearStart(user.start_date, today()),
      absences,
    };
  }

  // Sets, changes or removes the mark of a day and keeps the balances right
  async setAbsence(id: number, dto: SetAbsenceDto) {
    return this.sequelize.transaction(async (transaction) => {
      // two marks at once would both see the same balance
      const user = await this.find(id, transaction);
      if (user.start_date && dto.date < user.start_date) {
        throw new BadRequestException(
          'Не можна відмітити день до початку роботи',
        );
      }
      const key = { user_id: id, date: dto.date };
      const existing = await this.absenceRepository.findOne({
        where: key,
        transaction,
      });
      const previous = existing?.type ?? null;
      if (previous === dto.type) {
        return '';
      }
      // marks before the last renewal belong to the past period
      if (!user.leave_renewed_at || dto.date >= user.leave_renewed_at) {
        this.assertLeft(user, dto.type);
        this.changeBalance(user, previous, +1);
        this.changeBalance(user, dto.type, -1);
        await user.save({ transaction });
      }
      if (dto.type === null) {
        await existing!.destroy({ transaction });
        return 'Відмітку знято';
      }
      if (existing) {
        await existing.update({ type: dto.type }, { transaction });
      } else {
        await this.absenceRepository.create(
          { ...key, type: dto.type },
          { transaction },
        );
      }
      return 'Відмітку збережено';
    });
  }

  async renewLeave(id: number) {
    const user = await this.find(id);
    await user.update({
      sick_days_left: user.sick_days_per_year,
      vacation_days_left: user.vacation_days_per_year,
      leave_renewed_at: today(),
    });
  }

  private async find(id: number, transaction?: Transaction) {
    const user = await this.userRepository.findOne({
      ...(transaction
        ? { transaction, lock: transaction.LOCK.UPDATE }
        : withSalary),
      where: { id, role_id: policy.ids('personnel') },
    });
    if (!user) {
      throw new NotFoundException('Співробітника не знайдено');
    }
    return user;
  }

  private summary(
    user: User,
    year: number,
    absences: StaffAbsence[],
    holidays: string[],
  ) {
    const now = today();
    const history = (user.salary_history ?? []).map((item) => ({
      from: item.from_month,
      amount: item.amount,
    }));
    return {
      user,
      cells: buildSalaryCells({
        year,
        startDate: user.start_date,
        history,
        absences,
        holidays,
        today: now,
      }),
      current_salary: salaryFor(history, now.slice(0, 7)),
      needs_leave_renewal: needsLeaveRenewal(
        user.start_date,
        user.leave_renewed_at,
        now,
      ),
    };
  }

  private yearDates(year: number): WhereOptions {
    return { date: { [Op.between]: [`${year}-01-01`, `${year}-12-31`] } };
  }

  private assertLeft(user: User, type: AbsenceType | null) {
    if ((type === 'sick' || type === 'vacation') && user[BALANCES[type]] <= 0) {
      throw new BusinessError(
        `${LIMIT_NAMES[type]}: ліміт на цей робочий рік вичерпано`,
      );
    }
  }

  private changeBalance(user: User, type: AbsenceType | null, delta: number) {
    if (type === 'sick' || type === 'vacation') {
      user[BALANCES[type]] += delta;
    }
  }
}

import { readFile } from 'node:fs/promises';
import * as bcrypt from 'bcryptjs';
import type { Transaction } from 'sequelize';
import type { ModelCtor, Sequelize } from 'sequelize-typescript';
import { Attendance } from '../attendance/attendance.model.js';
import { today } from '../common/dates.js';
import { GroupTrainer } from '../groups/group-trainers.model.js';
import { Group } from '../groups/groups.model.js';
import { Holiday } from '../holidays/holidays.model.js';
import { InventoryCategory } from '../inventory/inventory-categories.model.js';
import { InventoryItem } from '../inventory/inventory-items.model.js';
import { Payment } from '../payments/payments.model.js';
import { StaffAbsence } from '../staff/staff-absences.model.js';
import { SalaryHistory } from '../users/salary-history.model.js';
import { User } from '../users/users.model.js';
import { seedDates } from './seed-dates.js';

export const SEED_MODELS: ModelCtor[] = [
  Group,
  User,
  SalaryHistory,
  GroupTrainer,
  Payment,
  Attendance,
  Holiday,
  StaffAbsence,
  InventoryCategory,
  InventoryItem,
];

// The demo data of the front end, the same ids
const folder = new URL('./seed-data/', import.meta.url);

type Row = Record<string, unknown>;
interface SeedUser extends Row {
  id: number;
  login: string;
  password: string;
  start_date?: string;
  leave_renewed_at?: string;
  salary_history?: { from: string; amount: number }[] | null;
}
interface SeedGroup extends Row {
  id: number;
  trainer_ids: number[];
}
interface SeedPayment extends Row {
  year: number;
  month: number;
}
interface SeedDay extends Row {
  date: string;
}
interface SeedHoliday extends SeedDay {
  name: string;
}

const load = async <T = Row>(name: string): Promise<T[]> =>
  JSON.parse(await readFile(new URL(`${name}.json`, folder), 'utf8')) as T[];

// The rows of the files with the dates moved to today
export async function prepareSeed() {
  const dates = seedDates(today());
  const users = await load<SeedUser>('users');
  const groups = await load<SeedGroup>('groups');
  const holidays = dates.holidays(await load<SeedHoliday>('holidays'));
  const payments = await load<SeedPayment>('payments');
  const attendance = await load<SeedDay & { student_id: number }>('attendance');
  const absences = await load<SeedDay>('staff-absences');
  const categories = await load('inventory-categories');
  const items = await load('inventory-items');

  const userRows = await Promise.all(
    users.map(async ({ password, salary_history: _, ...user }) => ({
      ...user,
      // '' in the files means "doesn't log in" and "no date"
      login: user.login || null,
      password_hash: password ? await bcrypt.hash(password, 10) : null,
      birthday: user.birthday || null,
      start_date: user.start_date ? dates.monthly(user.start_date) : null,
      leave_renewed_at: user.leave_renewed_at
        ? dates.monthly(user.leave_renewed_at)
        : null,
      trainer_notes: user.trainer_notes ?? '',
    })),
  );

  const holidayDates = new Set(holidays.map(({ date }) => date));
  const starts = new Map(userRows.map((user) => [user.id, user.start_date]));
  const moveDays = <T extends SeedDay>(rows: T[]) =>
    rows
      .map((row) => ({ ...row, date: dates.weekly(row.date) }))
      .filter(({ date }) => !holidayDates.has(date));

  return {
    groups: groups.map(({ trainer_ids: _, ...group }) => group),
    users: userRows as Partial<User>[],
    salaries: users.flatMap((user) =>
      (user.salary_history ?? []).map((item) => ({
        user_id: user.id,
        from_month: dates.month(item.from),
        amount: item.amount,
      })),
    ),
    trainers: groups.flatMap((group) =>
      group.trainer_ids.map((user_id) => ({ group_id: group.id, user_id })),
    ),
    payments: payments.map((payment) => {
      const [year, month] = dates
        .month(`${payment.year}-${String(payment.month).padStart(2, '0')}`)
        .split('-')
        .map(Number);
      return { ...payment, year, month };
    }),
    attendance: moveDays(attendance).filter(
      ({ student_id, date }) => date >= (starts.get(student_id) ?? ''),
    ),
    holidays,
    absences: moveDays(absences),
    categories,
    items,
  };
}

// Writes the rows into empty tables
export async function insertSeed(
  sequelize: Sequelize,
  rows: Awaited<ReturnType<typeof prepareSeed>>,
  transaction: Transaction,
) {
  const options = { transaction };
  await Group.bulkCreate(rows.groups, options);
  await User.bulkCreate(rows.users, options);
  await SalaryHistory.bulkCreate(rows.salaries, options);
  await GroupTrainer.bulkCreate(rows.trainers, options);
  await Payment.bulkCreate(rows.payments, options);
  await Attendance.bulkCreate(rows.attendance, options);
  await Holiday.bulkCreate(rows.holidays, options);
  await StaffAbsence.bulkCreate(rows.absences, options);
  await InventoryCategory.bulkCreate(rows.categories, options);
  await InventoryItem.bulkCreate(rows.items, options);

  // the ids came from the files: new records continue after them
  for (const model of SEED_MODELS) {
    if (model.getAttributes().id?.autoIncrement) {
      const table = model.tableName;
      await sequelize.query(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM "${table}"`,
        options,
      );
    }
  }
}

// Fills an empty database. Numbers of records by table
export async function seed(sequelize: Sequelize) {
  if (await User.count()) {
    throw new Error(
      'База не порожня. Сид лише для нової бази: створіть порожню, виконайте pnpm migrate і pnpm seed до першого запуску застосунку',
    );
  }
  const rows = await prepareSeed();
  await sequelize.transaction((transaction) =>
    insertSeed(sequelize, rows, transaction),
  );

  return Object.fromEntries(
    await Promise.all(
      SEED_MODELS.map(async (model) => [model.tableName, await model.count()]),
    ),
  ) as Record<string, number>;
}

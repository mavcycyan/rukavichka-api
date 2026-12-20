import { readFile } from 'node:fs/promises';
import * as bcrypt from 'bcryptjs';
import type { ModelCtor, Sequelize } from 'sequelize-typescript';
import { Attendance } from '../attendance/attendance.model.js';
import { GroupTrainer } from '../groups/group-trainers.model.js';
import { Group } from '../groups/groups.model.js';
import { Holiday } from '../holidays/holidays.model.js';
import { InventoryCategory } from '../inventory/inventory-categories.model.js';
import { InventoryItem } from '../inventory/inventory-items.model.js';
import { Payment } from '../payments/payments.model.js';
import { StaffAbsence } from '../staff/staff-absences.model.js';
import { SalaryHistory } from '../users/salary-history.model.js';
import { User } from '../users/users.model.js';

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
  salary_history?: { from: string; amount: number }[] | null;
}
interface SeedGroup extends Row {
  id: number;
  trainer_ids: number[];
}

const load = async <T = Row>(name: string): Promise<T[]> =>
  JSON.parse(await readFile(new URL(`${name}.json`, folder), 'utf8')) as T[];

// Fills an empty database. Numbers of records by table
export async function seed(sequelize: Sequelize) {
  if (await User.count()) {
    throw new Error(
      'База не порожня. Сид лише для нової бази: створіть порожню, виконайте pnpm migrate і pnpm seed до першого запуску застосунку',
    );
  }
  const users = await load<SeedUser>('users');
  const groups = await load<SeedGroup>('groups');
  const [payments, attendance, holidays, absences, categories, items] =
    await Promise.all(
      [
        'payments',
        'attendance',
        'holidays',
        'staff-absences',
        'inventory-categories',
        'inventory-items',
      ].map((name) => load(name)),
    );

  const userRows = await Promise.all(
    users.map(async ({ password, salary_history: _, ...user }) => ({
      ...user,
      // '' in the files means "doesn't log in" and "no date"
      login: user.login || null,
      password_hash: password ? await bcrypt.hash(password, 10) : null,
      birthday: user.birthday || null,
      start_date: user.start_date || null,
      leave_renewed_at: user.leave_renewed_at || null,
      trainer_notes: user.trainer_notes ?? '',
    })),
  );

  await sequelize.transaction(async (transaction) => {
    const options = { transaction };
    await Group.bulkCreate(
      groups.map(({ trainer_ids: _, ...group }) => group),
      options,
    );
    await User.bulkCreate(userRows as Partial<User>[], options);
    await SalaryHistory.bulkCreate(
      users.flatMap((user) =>
        (user.salary_history ?? []).map((item) => ({
          user_id: user.id,
          from_month: item.from,
          amount: item.amount,
        })),
      ),
      options,
    );
    await GroupTrainer.bulkCreate(
      groups.flatMap((group) =>
        group.trainer_ids.map((user_id) => ({ group_id: group.id, user_id })),
      ),
      options,
    );
    await Payment.bulkCreate(payments, options);
    await Attendance.bulkCreate(attendance, options);
    await Holiday.bulkCreate(holidays, options);
    await StaffAbsence.bulkCreate(absences, options);
    await InventoryCategory.bulkCreate(categories, options);
    await InventoryItem.bulkCreate(items, options);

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
  });

  return Object.fromEntries(
    await Promise.all(
      SEED_MODELS.map(async (model) => [model.tableName, await model.count()]),
    ),
  ) as Record<string, number>;
}

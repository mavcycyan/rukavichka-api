import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection } from '@nestjs/sequelize';
import { QueryTypes, type Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { today } from '../common/dates.js';
import { SEED_MODELS, insertSeed, prepareSeed } from './seeder.js';

const CHECK_INTERVAL = 10 * 60 * 1000;

// DEMO_RESET=true: once a day ALL data is replaced with the demo data. Only for the public demo.
// The free server sleeps at night, so the check runs at the start and then by timer
@Injectable()
export class DemoResetService
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(DemoResetService.name);
  private timer?: NodeJS.Timeout;
  private lastReset = '';
  private running = false;

  constructor(
    @InjectConnection() private sequelize: Sequelize,
    private config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    if (this.config.get<string>('DEMO_RESET') !== 'true') {
      return;
    }
    await this.check();
    this.timer = setInterval(() => void this.check(), CHECK_INTERVAL);
    this.timer.unref();
  }

  onApplicationShutdown() {
    clearInterval(this.timer);
  }

  private async check() {
    if (this.running || this.lastReset === today()) {
      return;
    }
    this.running = true;
    try {
      if (!(await this.isDone())) {
        await this.reset();
      }
      this.lastReset = today();
    } catch (error) {
      // the old data stays, the next check tries again
      this.logger.error('Demo data was not reset', (error as Error).stack);
    } finally {
      this.running = false;
    }
  }

  private async isDone(transaction?: Transaction) {
    const rows = await this.sequelize.query(
      'SELECT 1 FROM demo_reset WHERE date >= $1',
      { bind: [today()], type: QueryTypes.SELECT, transaction },
    );
    return rows.length > 0;
  }

  private async reset() {
    const rows = await prepareSeed();
    await this.sequelize.transaction(async (transaction) => {
      // during a deploy two servers work at the same time: the second one waits and sees the new date
      await this.sequelize.query(
        'LOCK TABLE demo_reset IN ACCESS EXCLUSIVE MODE',
        { transaction },
      );
      if (await this.isDone(transaction)) {
        return;
      }
      const tables = SEED_MODELS.map((model) => `"${model.tableName}"`);
      await this.sequelize.query(
        `TRUNCATE ${tables.join(', ')}, demo_reset RESTART IDENTITY`,
        { transaction },
      );
      await insertSeed(this.sequelize, rows, transaction);
      await this.sequelize.query('INSERT INTO demo_reset (date) VALUES ($1)', {
        bind: [today()],
        transaction,
      });
      this.logger.log('Demo data was reset');
    });
  }
}

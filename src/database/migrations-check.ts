import { Injectable, type OnModuleInit } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { createMigrator } from './migrator.js';

// Stops the start on a database without the latest migrations: otherwise queries fail later, one by one
@Injectable()
export class MigrationsCheck implements OnModuleInit {
  constructor(@InjectConnection() private sequelize: Sequelize) {}

  async onModuleInit() {
    const pending = await createMigrator(this.sequelize).pending();
    if (pending.length) {
      const names = pending.map((migration) => migration.name).join(', ');
      throw new Error(
        `Database is behind, run pnpm migrate. Pending: ${names}`,
      );
    }
  }
}

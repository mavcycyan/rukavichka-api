import type { ConfigService } from '@nestjs/config';
import type { SequelizeModuleOptions } from '@nestjs/sequelize';

export function databaseOptions(config: ConfigService): SequelizeModuleOptions {
  return {
    dialect: 'postgres',
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    username: config.getOrThrow<string>('DB_USER'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
    database: config.getOrThrow<string>('DB_NAME'),
    // cloud databases usually require it
    dialectOptions: config.get('DB_SSL') === 'true' ? { ssl: {} } : {},
    logging: false,
  };
}

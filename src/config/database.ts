import type { SequelizeOptions } from 'sequelize-typescript';

// get reads a variable: ConfigService in the app, process.env in scripts
export function databaseOptions(
  get: (key: string) => string | undefined,
): SequelizeOptions {
  const required = (key: string) => {
    const value = get(key);
    if (value === undefined) {
      throw new Error(`Environment variable ${key} is not set`);
    }
    return value;
  };
  return {
    dialect: 'postgres',
    host: required('DB_HOST'),
    port: Number(required('DB_PORT')),
    username: required('DB_USER'),
    password: required('DB_PASSWORD'),
    database: required('DB_NAME'),
    // cloud databases usually require it
    dialectOptions: get('DB_SSL') === 'true' ? { ssl: {} } : {},
    logging: false,
  };
}

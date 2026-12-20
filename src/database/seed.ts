import { loadEnvFile } from 'node:process';
import { Sequelize } from 'sequelize-typescript';
import { databaseOptions } from '../config/database.js';
import { envFilePath, NODE_ENV } from '../config/env.js';
import { createMigrator } from './migrator.js';
import { SEED_MODELS, seed } from './seeder.js';

// node dist/database/seed.js: the demo data with known passwords, never in production
try {
  loadEnvFile(envFilePath);
} catch {
  // the variables can come from the environment
}
if (NODE_ENV === 'production') {
  console.error('Сид із тестовими паролями не для production');
  process.exit(1);
}
const sequelize = new Sequelize({
  ...databaseOptions((key) => process.env[key]),
  models: SEED_MODELS,
});
try {
  if ((await createMigrator(sequelize).pending()).length) {
    throw new Error('Спершу виконайте pnpm migrate');
  }
  const counts = await seed(sequelize);
  for (const [table, count] of Object.entries(counts)) {
    console.log(`${table}: ${count}`);
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}

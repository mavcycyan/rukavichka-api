import { loadEnvFile } from 'node:process';
import { Sequelize } from 'sequelize-typescript';
import { databaseOptions } from '../config/database.js';
import { envFilePath } from '../config/env.js';
import { createMigrator } from './migrator.js';

// node dist/database/migrate.js      all new migrations
// node dist/database/migrate.js down the last one back
try {
  loadEnvFile(envFilePath);
} catch {
  // the variables can come from the environment
}
const sequelize = new Sequelize(databaseOptions((key) => process.env[key]));
const migrator = createMigrator(sequelize);
try {
  if (process.argv[2] === 'down') {
    const [undone] = await migrator.down();
    console.log(undone ? `Відкочено: ${undone.name}` : 'Відкочувати нічого');
  } else {
    const done = await migrator.up();
    for (const { name } of done) {
      console.log(`Виконано: ${name}`);
    }
    if (!done.length) {
      console.log('Нових міграцій немає');
    }
  }
} finally {
  await sequelize.close();
}

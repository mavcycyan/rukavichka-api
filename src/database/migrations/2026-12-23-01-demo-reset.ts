import type { QueryInterface } from 'sequelize';

// The day of the last reset of the demo data, one row. Empty without DEMO_RESET
export async function up({ sequelize }: QueryInterface) {
  await sequelize.query('CREATE TABLE demo_reset (date date PRIMARY KEY);');
}

export async function down({ sequelize }: QueryInterface) {
  await sequelize.query('DROP TABLE demo_reset;');
}

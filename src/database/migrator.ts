import { readdir } from 'node:fs/promises';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { QueryInterface } from 'sequelize';
import type { Sequelize } from 'sequelize-typescript';
import { SequelizeStorage, Umzug } from 'umzug';

export interface Migration {
  up(queryInterface: QueryInterface): Promise<void>;
  down(queryInterface: QueryInterface): Promise<void>;
}

const self = fileURLToPath(import.meta.url);
// .js after the build, .ts when run from the sources
const extension = extname(self);
const folder = join(dirname(self), 'migrations');

// Done migrations are kept in the table SequelizeMeta, each runs once
export function createMigrator(sequelize: Sequelize) {
  return new Umzug<QueryInterface>({
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: undefined,
    migrations: async (context) => {
      // the order of the names is the order of running
      const files = (await readdir(folder))
        .filter((file) => extname(file) === extension)
        .sort();
      const load = async (file: string) =>
        (await import(pathToFileURL(join(folder, file)).href)) as Migration;
      return files.map((file) => ({
        name: basename(file, extension),
        up: async () => (await load(file)).up(context),
        down: async () => (await load(file)).down(context),
      }));
    },
  });
}

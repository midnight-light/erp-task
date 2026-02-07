import { DataSource } from 'typeorm';
import { Container } from 'typedi';

import { config } from '@/config';
import { Logger } from '@/lib/logger';

import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

export const databaseLoader: MicroframeworkLoader = async (
  settings: MicroframeworkSettings | undefined
) => {
  const log = new Logger(databaseLoader.name);

  const dataSource = new DataSource({
    type: config.database.connection as 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'mssql',
    host: config.database.host,
    port: config.database.port,
    username: config.database.username,
    password: config.database.password,
    database: config.database.database,
    logging: config.database.logging,
    entities: ['src/api/entity/**/*.{js,ts}'],

    migrations: ['src/database/migrations/**/*.{js,ts}'],
    migrationsRun: true,
  });

  await dataSource.initialize();

  log.info('Database connected successfully');

  // Register DataSource in DI container for injection into repositories
  Container.set(DataSource, dataSource);

  if (settings) {
    settings.setData('data_source', dataSource);

    settings.onShutdown(() => {
      log.info('Closing database connection...');
      return dataSource.destroy();
    });
  }
};

import 'reflect-metadata';
import dotenv from 'dotenv';
import { DataSource } from 'typeorm';

dotenv.config();

/**
 * Standalone DataSource for TypeORM CLI.
 * Used for CLI commands
 * The application uses the DataSource from database.loader.ts.
 */
export const AppDataSource = new DataSource({
  type: (process.env.TYPEORM_CONNECTION as 'mysql') || 'mysql',
  host: process.env.TYPEORM_HOST || 'localhost',
  port: parseInt(process.env.TYPEORM_PORT || '3306', 10),
  username: process.env.TYPEORM_USERNAME || 'root',
  password: process.env.TYPEORM_PASSWORD || 'mysql',
  database: process.env.TYPEORM_DATABASE || 'erp_aero_t_task',
  logging: process.env.TYPEORM_LOGGING === 'true',

  // Entity dir
  entities: ['src/api/entity/**/*.{js,ts}'],

  // Migrations dir
  migrations: ['src/database/migrations/**/*.{js,ts}'],

  synchronize: false,
});

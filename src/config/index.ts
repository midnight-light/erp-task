import dotenv from 'dotenv';
import Joi from 'joi';
import type { StringValue } from 'ms';

import {
  appSchema,
  authSchema,
  databaseSchema,
  loggingSchema,
  rateLimitSchema,
  securitySchema,
  swaggerSchema,
} from './schemas';
import type {
  IAppConfig,
  IAuthConfig,
  IConfig,
  IDatabaseConfig,
  ILoggingConfig,
  IRateLimitConfig,
  ISecurityConfig,
  IServicesConfig,
  ISwaggerConfig,
  IValidatedEnv,
} from './types/env.types';
import { applyProductionValidation, validateEnv } from './validators/env.validator';

dotenv.config();

const baseEnvSchema = Joi.object({
  ...appSchema,
  ...databaseSchema,
  ...authSchema,
  ...securitySchema,
  ...loggingSchema,
  ...swaggerSchema,
  ...rateLimitSchema,
}).unknown(true);

const envSchema = applyProductionValidation(
  baseEnvSchema,
  (process.env.NODE_ENV as IValidatedEnv['NODE_ENV']) || 'development'
);

const validatedEnv = validateEnv(envSchema, process.env);

/**
 * @description Application configuration
 */
const app: IAppConfig = {
  env: validatedEnv.NODE_ENV,
  name: validatedEnv.APP_NAME,
  description: validatedEnv.APP_DESCRIPTION,
  version: validatedEnv.APP_VERSION,
  port: validatedEnv.PORT,
  schema: validatedEnv.APP_SCHEMA,
  host: validatedEnv.APP_HOST,
  banner: validatedEnv.APP_BANNER,
  apiPrefix: validatedEnv.API_PREFIX,
  isProduction: validatedEnv.NODE_ENV === 'production',
  isDevelopment: validatedEnv.NODE_ENV === 'development',
  isTest: validatedEnv.NODE_ENV === 'test',
  dirs: {
    controllers: [validatedEnv.CONTROLLERS_DIR],
    middlewares: [validatedEnv.MIDDLEWARES_DIR],
    interceptors: [validatedEnv.INTERCEPTORS_DIR],
  },
};

/**
 * @description Database configuration
 */
const database: IDatabaseConfig = {
  connection: validatedEnv.TYPEORM_CONNECTION,
  database: validatedEnv.TYPEORM_DATABASE,
  host: validatedEnv.TYPEORM_HOST,
  port: validatedEnv.TYPEORM_PORT,
  username: validatedEnv.TYPEORM_USERNAME,
  password: validatedEnv.TYPEORM_PASSWORD,
  logging: validatedEnv.TYPEORM_LOGGING,
  logger: validatedEnv.TYPEORM_LOGGER,
};

/**
 * @description Authentication configuration
 */
const auth: IAuthConfig = {
  jwtAccessSecret: validatedEnv.JWT_ACCESS_SECRET,
  jwtRefreshSecret: validatedEnv.JWT_REFRESH_SECRET,
  jwtAccessExpiresIn: validatedEnv.JWT_ACCESS_EXPIRES_IN as StringValue,
  jwtRefreshExpiresIn: validatedEnv.JWT_REFRESH_EXPIRES_IN as StringValue,
  bcryptSaltRounds: validatedEnv.BCRYPT_SALT_ROUNDS,
  jwtExpiresIn: validatedEnv.JWT_EXPIRES_IN as StringValue,
};

/**
 * @description External services configuration
 */
const services: IServicesConfig = {
  redis: {
    url: validatedEnv.REDIS_URL,
  },
};

/**
 * @description Security configuration
 */
const security: ISecurityConfig = {
  corsOrigin: validatedEnv.CORS_ORIGIN,
};

/**
 * @description Logging configuration
 */
const logging: ILoggingConfig = {
  level: validatedEnv.LOG_LEVEL,
};

/**
 * @description Swagger configuration
 */
const swagger: ISwaggerConfig = {
  enabled: validatedEnv.SWAGGER_ENABLED,
  route: validatedEnv.SWAGGER_ROUTE,
};

/**
 * @description Rate limiting configuration
 */
const rateLimit: IRateLimitConfig = {
  windowMs: validatedEnv.RATE_LIMIT_WINDOW,
  max: validatedEnv.RATE_LIMIT_MAX,
};

export const config: IConfig = Object.freeze({
  app,
  database,
  auth,
  services,
  security,
  logging,
  swagger,
  rateLimit,
});

export type { IConfig } from './types/env.types';
export type {
  IAppConfig,
  IAuthConfig,
  IDatabaseConfig,
  ILoggingConfig,
  IRateLimitConfig,
  ISecurityConfig,
  IServicesConfig,
  ISwaggerConfig,
} from './types/env.types';

/**
 * @description Helper functions
 */
export const isProduction = (): boolean => config.app.isProduction;

export const isDevelopment = (): boolean => config.app.isDevelopment;

export const isTest = (): boolean => config.app.isTest;

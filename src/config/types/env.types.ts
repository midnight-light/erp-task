import type { StringValue } from 'ms';

export type NodeEnvironment = 'development' | 'production' | 'test' | 'staging';

export type LogLevel = 'error' | 'warn' | 'info' | 'http' | 'verbose' | 'debug' | 'silly';

export interface IValidatedEnv {
  /** APP CONFIG */
  NODE_ENV: NodeEnvironment;
  APP_NAME: string;
  APP_DESCRIPTION: string;
  APP_VERSION: string;
  PORT: number;
  APP_SCHEMA: string;
  APP_HOST: string;
  APP_BANNER: boolean;
  CORS_ORIGIN: string;
  API_PREFIX: string;
  CONTROLLERS_DIR: string;
  MIDDLEWARES_DIR: string;
  INTERCEPTORS_DIR: string;

  /** DATABASE CONFIG */
  TYPEORM_CONNECTION: string;
  TYPEORM_DATABASE: string;
  TYPEORM_HOST: string;
  TYPEORM_PORT: number;
  TYPEORM_USERNAME: string;
  TYPEORM_PASSWORD: string;
  TYPEORM_LOGGING: boolean;
  TYPEORM_LOGGER: string;

  /** AUTH CONFIG */
  JWT_ACCESS_SECRET: string;
  JWT_ACCESS_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRES_IN: string;
  BCRYPT_SALT_ROUNDS: number;
  JWT_EXPIRES_IN: string;

  /** EXTERNAL SERVICES CONFIG */
  REDIS_URL: string;

  /** LOGGING CONFIG */
  LOG_LEVEL: LogLevel;

  /** SWAGGER CONFIG */
  SWAGGER_ENABLED: boolean;
  SWAGGER_ROUTE: string;

  /** RATE LIMIT CONFIG */
  RATE_LIMIT_WINDOW: string;
  RATE_LIMIT_MAX: number;
}

export interface IAppConfig {
  readonly env: NodeEnvironment;
  readonly name: string;
  readonly description: string;
  readonly version: string;
  readonly port: number;
  readonly schema: string;
  readonly host: string;
  readonly banner: boolean;
  readonly apiPrefix: string;
  readonly isProduction: boolean;
  readonly isDevelopment: boolean;
  readonly isTest: boolean;
  readonly dirs: {
    readonly controllers: string[];
    readonly middlewares: string[];
    readonly interceptors: string[];
  };
}

export interface IDatabaseConfig {
  readonly connection: string;
  readonly database: string;
  readonly host: string;
  readonly port: number;
  readonly username: string;
  readonly password: string;
  readonly logging: boolean;
  readonly logger: string;
}

export interface IAuthConfig {
  readonly jwtAccessSecret: string;
  readonly jwtRefreshSecret: string;
  readonly jwtAccessExpiresIn: StringValue;
  readonly jwtRefreshExpiresIn: StringValue;
  readonly bcryptSaltRounds: number;
  readonly jwtExpiresIn: StringValue;
}

export interface IRedisConfig {
  readonly url: string;
}

export interface IServicesConfig {
  readonly redis: IRedisConfig;
}

export interface ISecurityConfig {
  readonly corsOrigin: string;
}

export interface ILoggingConfig {
  readonly level: LogLevel;
}

export interface ISwaggerConfig {
  readonly enabled: boolean;
  readonly route: string;
}

export interface IRateLimitConfig {
  readonly windowMs: string;
  readonly max: number;
}

export interface IConfig {
  readonly app: IAppConfig;
  readonly database: IDatabaseConfig;
  readonly auth: IAuthConfig;
  readonly services: IServicesConfig;
  readonly security: ISecurityConfig;
  readonly logging: ILoggingConfig;
  readonly swagger: ISwaggerConfig;
  readonly rateLimit: IRateLimitConfig;
}

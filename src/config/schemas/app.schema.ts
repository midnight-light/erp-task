import Joi from 'joi';

export const appSchema = {
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development')
    .description('Node environment'),

  APP_NAME: Joi.string().required(),
  APP_DESCRIPTION: Joi.string().required(),
  APP_VERSION: Joi.string().default('1.0.0'),
  PORT: Joi.number().port().default(3000).description('Application port'),
  APP_SCHEMA: Joi.string().default('http').description('Application schema'),
  APP_HOST: Joi.string().default('localhost').description('Application host'),

  APP_BANNER: Joi.boolean().default(true).description('Enable application banner'),

  API_PREFIX: Joi.string()
    .pattern(/^\//)
    .default('/api')
    .description('API route prefix (must start with /)'),

  CONTROLLERS_DIR: Joi.string()
    .default('src/api/controllers/**/*.controller.ts')
    .description('Controllers directory'),

  MIDDLEWARES_DIR: Joi.string()
    .default('src/api/middlewares/**/*.middleware.ts')
    .description('Middlewares directory'),

  INTERCEPTORS_DIR: Joi.string()
    .default('src/api/interceptors/**/*.interceptor.ts')
    .description('Interceptors directory'),
};

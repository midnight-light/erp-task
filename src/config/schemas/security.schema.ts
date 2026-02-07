import Joi from 'joi';

export const securitySchema = {
  CORS_ORIGIN: Joi.string()
    .default('*')
    .description('CORS allowed origins (use * for all or comma-separated URLs)'),
};

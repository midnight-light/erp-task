import Joi from 'joi';

export const authSchema = {
  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhdwy]$/)
    .default('10m'),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhdwy]$/)
    .default('30d'),

  BCRYPT_SALT_ROUNDS: Joi.number().integer().min(10).max(14).default(12),
};

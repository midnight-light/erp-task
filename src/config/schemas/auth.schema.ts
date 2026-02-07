import Joi from 'joi';

export const authSchema = {
  JWT_SECRET: Joi.string().min(32).required().description('JWT secret key (minimum 32 characters)'),

  JWT_EXPIRES_IN: Joi.string()
    .pattern(/^\d+[smhdwy]$/)
    .default('7d')
    .description('JWT expiration time (e.g., 7d, 24h, 60m)'),
};

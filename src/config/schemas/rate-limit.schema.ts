import Joi from 'joi';

export const rateLimitSchema = {
  RATE_LIMIT_WINDOW: Joi.string()
    .pattern(/^\d+[smh]$/)
    .default('15m')
    .description('Rate limit time window (e.g., 15m, 1h)'),

  RATE_LIMIT_MAX: Joi.number()
    .integer()
    .min(1)
    .default(100)
    .description('Maximum number of requests per window'),
};

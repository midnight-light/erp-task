import Joi from 'joi';

import type { IValidatedEnv, NodeEnvironment } from '../types/env.types';

export function validateEnv(
  schema: Joi.ObjectSchema,
  envVariables: NodeJS.ProcessEnv
): IValidatedEnv {
  const { error, value } = schema.validate(envVariables, {
    abortEarly: false,
    stripUnknown: false,
    convert: true,
  });

  if (error) {
    const errorMessages = error.details
      .map((detail) => {
        const field = detail.path.join('.');
        const message = detail.message.replace(/"/g, '');
        return `  ❌ ${field}: ${message}`;
      })
      .join('\n');

    const errorHeader = '='.repeat(60);
    const fullError = [
      '',
      errorHeader,
      '❌ Environment Configuration Validation Failed',
      errorHeader,
      errorMessages,
      errorHeader,
      '',
    ].join('\n');

    throw new Error(fullError);
  }

  return value as IValidatedEnv;
}

export function applyProductionValidation(
  schema: Joi.ObjectSchema,
  env: NodeEnvironment
): Joi.ObjectSchema {
  if (env !== 'production') {
    return schema;
  }

  return schema.concat(
    Joi.object({
      JWT_SECRET: Joi.string().min(64).required(),
      SWAGGER_ENABLED: Joi.boolean().valid(false),
      DATABASE_LOGGING: Joi.boolean().valid(false),
      CORS_ORIGIN: Joi.string().not('*').required(),
    })
  );
}

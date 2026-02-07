import Joi from 'joi';

export const databaseSchema = {
  TYPEORM_CONNECTION: Joi.string()
    .valid('postgres', 'mysql', 'sqlite', 'mariadb', 'mssql')
    .required(),
  TYPEORM_DATABASE: Joi.string().required(),
  TYPEORM_HOST: Joi.string().required(),
  TYPEORM_PORT: Joi.number().port().required(),
  TYPEORM_USERNAME: Joi.string().required(),
  TYPEORM_PASSWORD: Joi.string().required(),
  TYPEORM_LOGGING: Joi.boolean().default(false),
  TYPEORM_LOGGER: Joi.string()
    .valid('simple-console', 'file', 'daily-rotate-file')
    .default('simple-console')
    .required(),
};

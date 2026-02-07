import Joi from 'joi';

export const swaggerSchema = {
  SWAGGER_ENABLED: Joi.boolean().default(true).description('Enable Swagger API documentation'),
  SWAGGER_ROUTE: Joi.string().default('/swagger').description('Swagger route'),
};

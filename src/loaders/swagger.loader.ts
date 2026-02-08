import { getMetadataStorage } from 'class-validator';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import { getMetadataArgsStorage } from 'routing-controllers';
import { routingControllersToSpec } from 'routing-controllers-openapi';
import * as swaggerUi from 'swagger-ui-express';

import { config } from '@/config';

import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

export const swaggerLoader: MicroframeworkLoader = (
  settings: MicroframeworkSettings | undefined
) => {
  if (settings && config.swagger.enabled) {
    const expressApp = settings.getData('express_app');

    const metadataStorage = getMetadataStorage();

    const schemas = validationMetadatasToSchemas({
      classValidatorMetadataStorage: metadataStorage,
      refPointerPrefix: '#/components/schemas/',
    });

    const swaggerFile = routingControllersToSpec(
      getMetadataArgsStorage(),
      {},
      {
        components: {
          schemas,
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
              description: 'Enter your JWT access token',
            },
          },
        },
      }
    );

    // Add npm infos to the swagger doc
    swaggerFile.info = {
      title: config.app.name,
      description: config.app.description,
      version: config.app.version,
    };

    swaggerFile.servers = [
      {
        url: `${config.app.schema}://${config.app.host}:${config.app.port}${config.app.apiPrefix}`,
      },
    ];

    expressApp.use(config.swagger.route, swaggerUi.serve, swaggerUi.setup(swaggerFile));
  }
};

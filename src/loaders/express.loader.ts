import { createExpressServer, getMetadataArgsStorage } from 'routing-controllers';

import { config } from '@/config';
import { Logger } from '@/lib/logger';

import type { Application } from 'express';
import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

export const expressLoader: MicroframeworkLoader = (
  settings: MicroframeworkSettings | undefined
) => {
  const log = new Logger(expressLoader.name);

  if (settings) {
    const app: Application = createExpressServer({
      cors: {
        origin: config.security.corsOrigin,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
      },
      classTransformer: true,
      routePrefix: config.app.apiPrefix,
      defaultErrorHandler: false,

      controllers: config.app.dirs.controllers,
      middlewares: config.app.dirs.middlewares,
      interceptors: config.app.dirs.interceptors,
    });

    const storage = getMetadataArgsStorage();
    storage.controllers.forEach((controller) => {
      log.info(`${controller.target.name} was registered on ${controller.route}`);
    });

    app.get('/status', (_req, res) => {
      res.status(200).end();
    });
    app.head('/status', (_req, res) => {
      res.status(200).end();
    });

    const server = app.listen(config.app.port, () => {});

    settings.setData('express_server', server);
    settings.setData('express_app', app);
  }
};

import 'reflect-metadata';

import { bootstrapMicroframework } from 'microframework-w3tec';

import { expressLoader } from '@/loaders/express.loader';
import { iocLoader } from '@/loaders/ioc.loader';
import { swaggerLoader } from '@/loaders/swagger.loader';
import { winstonLoader } from '@/loaders/winston.loader';

import { banner } from './lib/banner';
import { Logger } from './lib/logger';
import { databaseLoader } from './loaders/database.loader';

const log = new Logger(__filename);

/**
 * @description Loader is a place where you can configure all your modules during microframework
 * All loaders are executed one by one in a sequential order.
 */
bootstrapMicroframework({
  loaders: [winstonLoader, iocLoader, databaseLoader, expressLoader, swaggerLoader],
})
  .then(() => banner(log))
  .catch((error) => log.error(`Application is crashed: ${error}`));

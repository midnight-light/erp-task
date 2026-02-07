import { config } from '@/config';

import type { Logger } from '../lib/logger';

export function banner(log: Logger): void {
  if (config.app.banner) {
    const route = () => `${config.app.schema}://${config.app.host}:${config.app.port}`;
    log.info('-------------------------------------------------------');
    log.info(``);
    log.info(`API:     ${route()}${config.app.apiPrefix}`);
    log.info(`SWAGGER: ${route()}${config.swagger.route}`);
    log.info('-------------------------------------------------------');
  } else {
    log.info(`Application is up and running`);
  }
}

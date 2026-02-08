import { useContainer as routingUseContainer } from 'routing-controllers';
import { Container } from 'typedi';

import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

export const iocLoader: MicroframeworkLoader = (_settings: MicroframeworkSettings | undefined) => {
  routingUseContainer(Container);
};

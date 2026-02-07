import { useContainer as classValidatorUseContainer } from 'class-validator';
import { useContainer as routingUseContainer } from 'routing-controllers';
import { Container } from 'typedi';
import { useContainer } from 'typeorm';

import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';

export const iocLoader: MicroframeworkLoader = (_settings: MicroframeworkSettings | undefined) => {
  routingUseContainer(Container);
  useContainer(Container, { fallback: true });
  classValidatorUseContainer(Container);
};

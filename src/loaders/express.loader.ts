import { Action, createExpressServer, getMetadataArgsStorage } from 'routing-controllers';

import { config } from '@/config';
import { Logger } from '@/lib/logger';

import type { Application } from 'express';
import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';
import Container from 'typedi';
import { TokenService } from '@/api/services/token.service';
import { BlacklistedTokenRepository } from '@/api/repositories/blacklisted-token.repository';
import { ICurrentUser } from '@/interfaces/auth/token-payload';
import { UserRepository } from '@/api/repositories/user.repository';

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
      authorizationChecker: async (action: Action, _roles: string[]): Promise<boolean> => {
        const tokenService = Container.get(TokenService);
        const blacklistRepo = Container.get(BlacklistedTokenRepository);
        const userRepo = Container.get(UserRepository);

        const authHeader = action.request.headers['authorization'];
        if (!authHeader?.startsWith('Bearer ')) {
          return false;
        }

        const token = authHeader.slice(7); // Remove 'Bearer '
        if (!token) {
          return false;
        }

        const payload = tokenService.verifyAccessToken(token);

        const isBlacklisted = await blacklistRepo.isBlacklisted(payload.jti);
        if (isBlacklisted) {
          return false;
        }

        const user = await userRepo.findById(payload.userId);
        if (!user || user.tokenVersion !== payload.tokenVersion) {
          return false; // token version mismatch, token is invalid, user is logged out
        }

        // Attach user info to request for currentUserChecker
        (action.request as any).currentUser = {
          userId: payload.userId,
          deviceId: payload.deviceId,
          jti: payload.jti,
          tokenVersion: payload.tokenVersion,
          exp: payload.exp,
        } satisfies ICurrentUser;

        return true;
      },
      /**
       * Called when @CurrentUser() decorator is used.
       * Returns the user info attached by authorizationChecker.
       */
      currentUserChecker: async (action: Action): Promise<ICurrentUser | undefined> => {
        return (action.request as any).currentUser;
      },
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

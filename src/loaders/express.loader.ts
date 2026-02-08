import { Action, getMetadataArgsStorage, useExpressServer } from 'routing-controllers';

import { config } from '@/config';
import { Logger } from '@/lib/logger';

import express, { type Application } from 'express';
import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';
import Container from 'typedi';
import { TokenService } from '@/api/services/token.service';
import { BlacklistedTokenRepository } from '@/api/repositories/blacklisted-token.repository';
import { IAccessTokenPayload, ICurrentUser } from '@/interfaces/auth/token-payload';
import { UserRepository } from '@/api/repositories/user.repository';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import ms from 'ms';

export const expressLoader: MicroframeworkLoader = (
  settings: MicroframeworkSettings | undefined
) => {
  const log = new Logger(expressLoader.name);

  if (settings) {
    const app: Application = express();

    app.use(helmet());

    app.use(
      compression({
        filter: (req, res) => {
          if (req.path.includes('/files/')) {
            return false;
          }
          return compression.filter(req, res);
        },
      })
    );

    app.use(
      rateLimit({
        windowMs: ms('15m'),
        limit: 100,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: {
          success: false,
          error: {
            status: 429,
            message: 'Too many requests, please try again later',
          },
        },
      })
    );

    useExpressServer(app, {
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
        let payload: IAccessTokenPayload;
        try {
          payload = tokenService.verifyAccessToken(token);
        } catch (error) {
          return false;
        }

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

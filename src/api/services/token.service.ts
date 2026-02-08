import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Service } from 'typedi';

import { config } from '@/config';
import { UnauthorizedError } from '@/exceptions/app-error';

import type { IAccessTokenPayload, IRefreshTokenPayload } from '@/interfaces/auth/token-payload';

@Service()
export class TokenService {
  /**
   * @description Generate an access + refresh token pair.
   */
  public generateTokenPair(
    userId: string,
    deviceId: string,
    tokenVersion: number
  ): { accessToken: string; refreshToken: string; accessJti: string; refreshJti: string } {
    const accessJti = uuidv4();
    const refreshJti = uuidv4();

    const accessToken = jwt.sign(
      {
        userId,
        deviceId,
        jti: accessJti,
        tokenVersion,
        type: 'access' as const,
      },
      config.auth.jwtAccessSecret,
      { expiresIn: config.auth.jwtAccessExpiresIn }
    );

    const refreshToken = jwt.sign(
      {
        userId,
        deviceId,
        jti: refreshJti,
        type: 'refresh' as const,
      },
      config.auth.jwtRefreshSecret,
      { expiresIn: config.auth.jwtRefreshExpiresIn }
    );

    return { accessToken, refreshToken, accessJti, refreshJti };
  }

  /**
   * @description Verify and decode an access token.
   */
  public verifyAccessToken(token: string): IAccessTokenPayload {
    try {
      const payload = jwt.verify(token, config.auth.jwtAccessSecret) as IAccessTokenPayload;

      if (payload.type !== 'access') {
        throw new UnauthorizedError('Invalid token type');
      }

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedError) throw error;

      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError('Access token has expired');
      }

      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Invalid access token');
      }

      throw new UnauthorizedError('Token verification failed');
    }
  }

  /**
   * @description Verify and decode a refresh token.
   */
  public verifyRefreshToken(token: string): IRefreshTokenPayload {
    try {
      const payload = jwt.verify(token, config.auth.jwtRefreshSecret) as IRefreshTokenPayload;

      if (payload.type !== 'refresh') {
        throw new UnauthorizedError('Invalid token type');
      }

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedError) throw error;

      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedError('Refresh token has expired');
      }

      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      throw new UnauthorizedError('Token verification failed');
    }
  }
}

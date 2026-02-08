import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Service } from 'typedi';

import { config } from '@/config';
import { ConflictError, UnauthorizedError } from '@/exceptions/app-error';
import { Logger } from '@/lib/logger';
import { expiresAtFromNow } from '@/utils/duration';

import { BlacklistedTokenRepository } from '@/api/repositories/blacklisted-token.repository';
import { RefreshTokenRepository } from '@/api/repositories/refresh-token.repository';
import { UserRepository } from '@/api/repositories/user.repository';
import { TokenService } from '@/api/services/token.service';

import type { ICurrentUser } from '@/interfaces/auth/token-payload';

export interface ISignInInput {
  email: string;
  password: string;
  deviceId?: string;
}

export interface ISignUpInput {
  email: string;
  password: string;
}

export interface IAuthResult {
  accessToken: string;
  refreshToken: string;
}

export interface ISafeUser {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * SECURITY NOTES:
 * - Passwords hashed with bcrypt (configurable salt rounds)
 * - Refresh tokens stored by JTI in DB (not the raw JWT)
 * - Token rotation on refresh (old refresh token invalidated)
 * - Access token blacklisting on logout (short TTL in blacklist)
 * - Per-device session tracking via deviceId
 * - Generic error messages to prevent user enumeration
 */
@Service()
export class AuthService {
  private readonly log = new Logger(AuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly blacklistedTokenRepository: BlacklistedTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  /**
   * @description Register a new user.
   */
  async signUp(input: ISignUpInput): Promise<IAuthResult> {
    this.log.info(`Sign-up attempt for email: ${input.email}`);

    const exists = await this.userRepository.existsByEmail(input.email);
    if (exists) {
      throw new ConflictError(`User already exists`);
    }

    const hashedPassword = await bcrypt.hash(input.password, config.auth.bcryptSaltRounds);

    const user = await this.userRepository.create({
      id: input.email,
      password: hashedPassword,
    });

    this.log.info(`User registered successfully: ${user.id}`);

    const signInInput: ISignInInput = {
      email: input.email,
      password: input.password,
      deviceId: uuidv4(),
    };

    this.log.info(`Signing in user ${JSON.stringify(signInInput, null, 2)}...`);

    return this.signIn(signInInput);
  }

  /**
   * @description Authenticate user and create a token pair for the device.
   *
   * Flow:
   * 1. Find user by email
   * 2. Compare password with bcrypt
   * 3. Generate access + refresh token pair
   * 4. Store refresh token JTI in DB (upsert by userId + deviceId)
   * 5. Return token pair
   */
  async signIn(input: ISignInInput): Promise<IAuthResult> {
    this.log.info(`Sign-in attempt for email: ${input.email}`);

    const user = await this.userRepository.findByEmailWithPassword(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const deviceId = input.deviceId || uuidv4();

    const { accessToken, refreshToken, refreshJti } = this.tokenService.generateTokenPair(
      user.id,
      deviceId,
      user.tokenVersion
    );

    // Store refresh token in DB (one per device, upsert)
    await this.refreshTokenRepository.upsert({
      jti: refreshJti,
      userId: user.id,
      deviceId,
      expiresAt: expiresAtFromNow(config.auth.jwtRefreshExpiresIn),
    });

    this.log.info(`User ${user.id} signed in from device ${deviceId}`);

    return { accessToken, refreshToken };
  }

  /**
   * @description Refresh token rotation exchange a valid refresh token for a new pair.
   *
   * Flow:
   * 1. Verify refresh token JWT signature + expiry
   * 2. Look up refresh token by JTI in DB
   * 3. If not found, then token already used or revoked, then reject
   * 4. Delete old refresh token record
   * 5. Generate new token pair
   * 6. Store new refresh token in DB
   * 7. Return new pair
   */
  async refresh(refreshTokenJwt: string): Promise<IAuthResult> {
    const payload = this.tokenService.verifyRefreshToken(refreshTokenJwt);

    const user = await this.userRepository.findById(payload.userId);

    if (!user) throw new UnauthorizedError('User not found');

    const storedToken = await this.refreshTokenRepository.findByJti(payload.jti);
    if (!storedToken) {
      this.log.warn(
        `Refresh token reuse detected for user ${payload.userId}, device ${payload.deviceId}. ` +
          `Possible token theft — consider revoking all sessions.`
      );
      throw new UnauthorizedError('Refresh token has been revoked or already used');
    }

    if (storedToken.expiresAt < new Date()) {
      await this.refreshTokenRepository.deleteByJti(payload.jti);
      throw new UnauthorizedError('Refresh token has expired');
    }

    // Delete old refresh token
    await this.refreshTokenRepository.deleteByJti(payload.jti);

    const { accessToken, refreshToken, refreshJti } = this.tokenService.generateTokenPair(
      payload.userId,
      payload.deviceId,
      user.tokenVersion
    );

    await this.refreshTokenRepository.upsert({
      jti: refreshJti,
      userId: payload.userId,
      deviceId: payload.deviceId,
      expiresAt: expiresAtFromNow(config.auth.jwtRefreshExpiresIn),
    });

    this.log.debug(`Tokens refreshed for user ${payload.userId}, device ${payload.deviceId}`);

    return { accessToken, refreshToken };
  }

  /**
   * @description Logout from current device only.
   *
   * Flow:
   * 1. Delete refresh token for (userId, deviceId) from DB
   * 2. Blacklist the current access token JTI until it naturally expires
   *
   * Other devices remain unaffected their refresh tokens stay in DB.
   *
   * @param currentUser - extracted from the verified access token by auth middleware
   */
  async logout(currentUser: ICurrentUser): Promise<void> {
    this.log.info(`Logout: user ${currentUser.userId}, device ${currentUser.deviceId}`);

    await this.refreshTokenRepository.deleteByUserAndDevice(
      currentUser.userId,
      currentUser.deviceId
    );

    const accessTokenExpiresAt = new Date(currentUser.exp * 1000);
    await this.blacklistedTokenRepository.add(currentUser.jti, accessTokenExpiresAt);

    this.log.info(
      `User ${currentUser.userId} logged out from device ${currentUser.deviceId}. ` +
        `Access token blacklisted until ${accessTokenExpiresAt.toISOString()}.`
    );
  }

  /**
   * @descriptionLogout from ALL devices (nuclear option).
   * Deletes all refresh tokens and blacklists current access token.
   */
  async logoutAll(currentUser: ICurrentUser): Promise<void> {
    this.log.info(`Logout all devices: user ${currentUser.userId}`);

    await this.refreshTokenRepository.deleteAllByUser(currentUser.userId);

    const accessTokenExpiresAt = new Date(currentUser.exp * 1000);
    await this.blacklistedTokenRepository.add(currentUser.jti, accessTokenExpiresAt);

    await this.userRepository.incrementTokenVersion(currentUser.userId);

    this.log.info(`User ${currentUser.userId} logged out from all devices.`);
  }

  async getProfile(userId: string): Promise<ISafeUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    return this.toSafeUser(user);
  }

  private toSafeUser(user: { id: string; createdAt: Date; updatedAt: Date }): ISafeUser {
    return {
      id: user.id,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

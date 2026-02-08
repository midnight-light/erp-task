/**
 * @description JWT payload for access tokens
 * @param userId - User ID
 * @param deviceId - Device ID
 * @param type - Token type
 * @param iat - Issued at time
 * @param jti - JWT ID
 * @param exp - Expiration time
 */
export interface IAccessTokenPayload {
  userId: string;
  deviceId: string;
  jti: string;
  tokenVersion: number;
  type: 'access';
  iat: number;
  exp: number;
}

/**
 * @description JWT payload for refresh tokens
 * @param userId - User ID
 * @param deviceId - Device ID
 * @param jti - JWT ID
 * @param exp - Expiration time
 */
export interface IRefreshTokenPayload {
  userId: string;
  deviceId: string;
  jti: string;
  type: 'refresh';
  iat: number;
  exp: number;
}

/**
 * @description Decoded user info attached to request after auth middleware.
 * @param userId - User ID
 * @param deviceId - Device ID
 * @param jti - JWT ID
 * @param tokenVersion - Token version
 * @param exp - Expiration time
 */
export interface ICurrentUser {
  userId: string;
  deviceId: string;
  jti: string;
  tokenVersion: number;
  exp: number;
}

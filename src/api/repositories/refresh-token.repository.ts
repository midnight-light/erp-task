import { Service } from 'typedi';
import { DataSource, LessThan, type Repository } from 'typeorm';

import { RefreshTokenEntity } from '@/api/entity/refresh-token';

@Service()
export class RefreshTokenRepository {
  private readonly repo: Repository<RefreshTokenEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(RefreshTokenEntity);
  }

  /**
   * @description Create or replace refresh token for a (userId, deviceId) pair.
   */
  async upsert(
    data: Pick<RefreshTokenEntity, 'jti' | 'userId' | 'deviceId' | 'expiresAt'>
  ): Promise<void> {
    await this.repo.upsert(
      {
        jti: data.jti,
        userId: data.userId,
        deviceId: data.deviceId,
        expiresAt: data.expiresAt,
      },
      {
        conflictPaths: ['userId', 'deviceId'],
      }
    );
  }

  /**
   * @description Find a valid (non-expired) refresh token by its JTI.
   */
  async findByJti(jti: string): Promise<RefreshTokenEntity | null> {
    return this.repo.findOne({
      where: { jti },
    });
  }

  /**
   * @description Delete refresh token by JTI (used during token rotation).
   */
  async deleteByJti(jti: string): Promise<void> {
    await this.repo.delete({ jti });
  }

  /**
   * @description Delete ALL refresh tokens for a specific user + device.
   */
  async deleteByUserAndDevice(userId: string, deviceId: string): Promise<void> {
    await this.repo.delete({ userId, deviceId });
  }

  /**
   * @description Delete ALL refresh tokens for a user (logout from all devices).
   */
  async deleteAllByUser(userId: string): Promise<void> {
    await this.repo.delete({ userId });
  }

  /**
   * @descriptionCleanup expired refresh tokens.
   */
  async deleteExpired(): Promise<number> {
    const result = await this.repo.delete({
      expiresAt: LessThan(new Date()),
    });
    return result.affected ?? 0;
  }
}

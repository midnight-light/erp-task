import { Service } from 'typedi';
import { DataSource, LessThan, type Repository } from 'typeorm';

import { BlacklistedTokenEntity } from '@/api/entity/black-listed-token';
import { Logger } from '@/lib/logger';

@Service()
export class BlacklistedTokenRepository {
  private readonly repo: Repository<BlacklistedTokenEntity>;
  private readonly log = new Logger(BlacklistedTokenRepository.name);

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(BlacklistedTokenEntity);
  }

  /**
   * @description Add an access tokens JTI to the blacklist.
   */
  async add(jti: string, expiresAt: Date): Promise<void> {
    await this.repo.upsert({ jti, expiresAt }, ['jti']);
  }

  /**
   * @description Check if an access tokens JTI is blacklisted.
   */
  async isBlacklisted(jti: string): Promise<boolean> {
    const entry = await this.repo.findOne({ where: { jti } });

    this.log.info(`Blacklisted token: ${JSON.stringify(entry, null, 2)}`);

    if (!entry) return false;

    // If the blacklist entry has expired, the access token is also expired,
    // so JWT verification would have already rejected it. Clean up anyway.
    if (entry.expiresAt < new Date()) {
      await this.repo.delete({ id: entry.id });
      return false;
    }

    return true;
  }

  /**
   * @descriptionCleanup expired blacklist entries.
   */
  async deleteExpired(): Promise<number> {
    const result = await this.repo.delete({
      expiresAt: LessThan(new Date()),
    });
    return result.affected ?? 0;
  }
}

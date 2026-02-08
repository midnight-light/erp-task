import { Service } from 'typedi';
import { DataSource, type Repository } from 'typeorm';

import { UserEntity } from '@/api/entity/user';

@Service()
export class UserRepository {
  private readonly repo: Repository<UserEntity>;

  constructor(dataSource: DataSource) {
    this.repo = dataSource.getRepository(UserEntity);
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  /**
   * @description Find user by email with password.
   * @param email - User email.
   */
  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return this.repo
      .createQueryBuilder('user')
      .where('user.id = :email', { email })
      .addSelect('user.password')
      .getOne();
  }

  async create(data: Pick<UserEntity, 'id' | 'password'>): Promise<UserEntity> {
    const user = this.repo.create(data);
    return this.repo.save(user);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.repo.exists({ where: { id: email } });
  }

  /**
   * @description Increment the token version for a user.
   * @param userId - User ID.
   */
  async incrementTokenVersion(userId: string): Promise<void> {
    await this.repo.increment({ id: userId }, 'tokenVersion', 1);
  }
}

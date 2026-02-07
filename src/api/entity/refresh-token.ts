import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';

import { UserEntity } from './user';

@Entity('refresh_tokens')
@Index(['userId', 'deviceId'], { unique: true })
export class RefreshTokenEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * @description JWT ID from refresh token payload.
   * Unique identifier for lookup when token rotation.
   */
  @Column({ type: 'varchar', unique: true })
  jti!: string;

  /**
   * @description ID device from which the login was performed.
   * Allows selective logout: delete only the token of a specific device.
   */
  @Column({ type: 'varchar', length: 255 })
  deviceId!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @ManyToOne(() => UserEntity, (user) => user.refreshTokens, { onDelete: 'CASCADE' })
  user!: Relation<UserEntity>;

  @Column({ type: 'timestamp' })
  expiresAt!: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;
}

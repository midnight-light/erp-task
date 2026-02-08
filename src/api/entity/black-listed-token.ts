import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Stores JTIs of access tokens that were revoked before their natural expiry.
 * A periodic cleanup job should remove rows where expiresAt < NOW().
 *
 */
@Entity('blacklisted_tokens')
export class BlacklistedTokenEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** JWT ID of the revoked access token */
  @Column({ type: 'varchar', unique: true })
  jti!: string;

  @Column({ type: 'timestamp' })
  expiresAt!: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;
}

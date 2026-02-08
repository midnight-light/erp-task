import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { RefreshTokenEntity } from './refresh-token';
import { FileEntity } from './file';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string; // email

  @Column({ type: 'varchar', length: 255, select: false })
  password!: string;

  @OneToMany(() => RefreshTokenEntity, (token) => token.user, { cascade: true })
  refreshTokens!: RefreshTokenEntity[];

  @Column({ type: 'int', default: 0 })
  tokenVersion!: number;

  @OneToMany(() => FileEntity, (file) => file.user, { cascade: true })
  files!: FileEntity[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}

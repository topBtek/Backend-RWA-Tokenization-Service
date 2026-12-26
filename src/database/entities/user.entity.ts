import { Column, Entity, Index, OneToOne } from 'typeorm';
import { BaseEntity } from '../base.entity';
import { UserRole, UserStatus } from '../../common/enums';
import { Investor } from './investor.entity';

@Entity('users')
export class User extends BaseEntity {
  @Index({ unique: true })
  @Column()
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status!: UserStatus;

  @Column({ nullable: true })
  fullName?: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt?: Date;

  @OneToOne(() => Investor, (investor) => investor.user)
  investor?: Investor;
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Business } from './business.entity';
import { User } from '../../auth/entities/user.entity';
import { BusinessStatus } from '../enums/business-status.enum';

@Entity('status_history')
export class StatusHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Business, (b) => b.statusHistory)
  @JoinColumn({ name: 'business_id' })
  business: Business;

  @Column({ name: 'from_status', type: 'enum', enum: BusinessStatus, nullable: true })
  fromStatus: BusinessStatus | null;

  @Column({ name: 'to_status', type: 'enum', enum: BusinessStatus })
  toStatus: BusinessStatus;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'changed_by' })
  changedBy: User;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'changed_at' })
  changedAt: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { Business } from '../../businesses/entities/business.entity';
import { Faculty } from './faculty.entity';
import { SignatureSchema } from './signature-schema.entity';
import { User } from '../../auth/entities/user.entity';
import { Combination } from './combination.entity';
import { SignatureEvent } from './signature-event.entity';

export enum SignatureRequestStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('signature_requests')
export class SignatureRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Business)
  @JoinColumn({ name: 'account_id' })
  account: Business;

  @ManyToOne(() => Faculty)
  @JoinColumn({ name: 'faculty_id' })
  faculty: Faculty;

  @ManyToOne(() => SignatureSchema)
  @JoinColumn({ name: 'schema_id' })
  schema: SignatureSchema;

  @Column({ name: 'document_ref', nullable: true })
  documentRef: string;

  @Column({ type: 'enum', enum: SignatureRequestStatus, default: SignatureRequestStatus.PENDING })
  status: SignatureRequestStatus;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  @OneToMany(() => Combination, (c) => c.signatureRequest, { cascade: true })
  combinations: Combination[];

  @OneToMany(() => SignatureEvent, (e) => e.signatureRequest)
  events: SignatureEvent[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date;
}

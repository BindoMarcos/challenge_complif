import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { SignatureRequest } from './signature-request.entity';
import { Signer } from './signer.entity';

@Entity('signature_events')
export class SignatureEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SignatureRequest, (sr) => sr.events)
  @JoinColumn({ name: 'signature_request_id' })
  signatureRequest: SignatureRequest;

  @ManyToOne(() => Signer)
  @JoinColumn({ name: 'signer_id' })
  signer: Signer;

  @CreateDateColumn({ name: 'signed_at' })
  signedAt: Date;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress: string;

  @Column({ name: 'signature_hash', nullable: true })
  signatureHash: string;
}

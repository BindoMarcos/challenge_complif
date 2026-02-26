import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { SignatureSchema } from './signature-schema.entity';
import { Signer } from './signer.entity';

@Entity('groups')
export class Group {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SignatureSchema, (s) => s.groups)
  @JoinColumn({ name: 'schema_id' })
  schema: SignatureSchema;

  @Column({ name: 'schema_id' })
  schemaId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => Signer, (s) => s.group)
  signers: Signer[];
}

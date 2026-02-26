import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { SignatureRequest } from './signature-request.entity';
import { RuleOption } from './rule-option.entity';
import { CombinationRequirement } from './combination-requirement.entity';

export enum CombinationStatus {
  POSSIBLE = 'possible',
  FULFILLED = 'fulfilled',
  DISCARDED = 'discarded',
}

@Entity('combinations')
export class Combination {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SignatureRequest, (sr) => sr.combinations)
  @JoinColumn({ name: 'signature_request_id' })
  signatureRequest: SignatureRequest;

  @ManyToOne(() => RuleOption)
  @JoinColumn({ name: 'rule_option_id' })
  ruleOption: RuleOption;

  @Column({ type: 'enum', enum: CombinationStatus, default: CombinationStatus.POSSIBLE })
  status: CombinationStatus;

  @OneToMany(() => CombinationRequirement, (cr) => cr.combination, { cascade: true })
  requirements: CombinationRequirement[];
}

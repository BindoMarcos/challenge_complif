import { Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Rule } from './rule.entity';
import { RuleOptionRequirement } from './rule-option-requirement.entity';

@Entity('rule_options')
export class RuleOption {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Rule, (r) => r.options)
  @JoinColumn({ name: 'rule_id' })
  rule: Rule;

  @OneToMany(() => RuleOptionRequirement, (req) => req.ruleOption, { cascade: true })
  requirements: RuleOptionRequirement[];
}

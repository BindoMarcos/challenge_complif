import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { RuleOption } from './rule-option.entity';
import { Group } from './group.entity';

@Entity('rule_option_requirements')
export class RuleOptionRequirement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => RuleOption, (o) => o.requirements)
  @JoinColumn({ name: 'rule_option_id' })
  ruleOption: RuleOption;

  @ManyToOne(() => Group)
  @JoinColumn({ name: 'group_id' })
  group: Group;

  @Column({ name: 'required_count' })
  requiredCount: number;
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Combination } from './combination.entity';
import { Group } from './group.entity';

@Entity('combination_requirements')
export class CombinationRequirement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Combination, (c) => c.requirements)
  @JoinColumn({ name: 'combination_id' })
  combination: Combination;

  @ManyToOne(() => Group)
  @JoinColumn({ name: 'group_id' })
  group: Group;

  @Column({ name: 'required_count' })
  requiredCount: number;

  @Column({ name: 'fulfilled_count', default: 0 })
  fulfilledCount: number;
}

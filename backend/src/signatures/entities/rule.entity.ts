import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { SignatureSchema } from './signature-schema.entity';
import { Faculty } from './faculty.entity';
import { RuleOption } from './rule-option.entity';

@Entity('rules')
export class Rule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SignatureSchema, (s) => s.rules)
  @JoinColumn({ name: 'schema_id' })
  schema: SignatureSchema;

  @ManyToOne(() => Faculty, (f) => f.rules)
  @JoinColumn({ name: 'faculty_id' })
  faculty: Faculty;

  @Column({ nullable: true })
  description: string;

  @OneToMany(() => RuleOption, (o) => o.rule, { cascade: true })
  options: RuleOption[];
}

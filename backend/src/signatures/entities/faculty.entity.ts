import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Rule } from './rule.entity';

@Entity('faculties')
export class Faculty {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column()
  description: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => Rule, (rule) => rule.faculty)
  rules: Rule[];
}

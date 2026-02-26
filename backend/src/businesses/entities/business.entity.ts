import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
    UpdateDateColumn, ManyToOne, OneToMany, JoinColumn,
    Index
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Document } from '../../documents/entities/document.entity';
import { StatusHistory } from './status-history.entity';
import { BusinessStatus } from '../enums/business-status.enum';
import { BusinessIndustry } from '../enums/business-industry.enum';

@Entity('businesses')
export class Business {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Index({ unique: true })
    @Column({ name: 'tax_id' })
    taxId: string;

    @Column({ name: 'tax_id_type', default: 'CUIT' })
    taxIdType: string;

    @Column({ length: 2 })
    country: string;

    @Column({ type: 'enum', enum: BusinessIndustry })
    industry: BusinessIndustry;

    @Column({ type: 'enum', enum: BusinessStatus, default: BusinessStatus.PENDING })
    status: BusinessStatus;

    @Column({ name: 'risk_score', default: 0 })
    riskScore: number;

    @Column({ name: 'risk_details', type: 'jsonb', nullable: true })
    riskDetails: Record<string, any>;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'created_by' })
    createdBy: User;

    @OneToMany(() => Document, doc => doc.business)
    documents: Document[];

    @OneToMany(() => StatusHistory, sh => sh.business)
    statusHistory: StatusHistory[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
import {
    Entity, PrimaryGeneratedColumn, Column,
    ManyToOne, JoinColumn, CreateDateColumn,
} from 'typeorm';
import { Business } from '../../businesses/entities/business.entity';
import { User } from '../../auth/entities/user.entity';

export enum DocumentType {
    FISCAL_CERTIFICATE = 'fiscal_certificate',
    REGISTRATION_CERTIFICATE = 'registration_certificate',
    INSURANCE_POLICY = 'insurance_policy',
    OTHER = 'other',
}

@Entity('documents')
export class Document {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Business, b => b.documents, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'business_id' })
    business: Business;

    @Column({ name: 'business_id' })
    businessId: string;

    @Column({ type: 'enum', enum: DocumentType })
    type: DocumentType;

    @Column()
    filename: string;

    @Column({ name: 's3_key' })
    s3Key: string;

    @Column({ name: 's3_url' })
    s3Url: string;

    @Column({ name: 'mime_type' })
    mimeType: string;

    @Column({ name: 'size_bytes' })
    sizeBytes: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'uploaded_by' })
    uploadedBy: User;

    @CreateDateColumn({ name: 'uploaded_at' })
    uploadedAt: Date;
}
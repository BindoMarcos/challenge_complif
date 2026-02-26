import {
    Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
    S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { Document, DocumentType } from './entities/document.entity';
import { Business } from '../businesses/entities/business.entity';
import { RiskService } from '../risk/risk.service';

@Injectable()
export class DocumentsService {
    private readonly s3: S3Client;
    private readonly bucket: string;

    constructor(
        @InjectRepository(Document) private documentRepo: Repository<Document>,
        @InjectRepository(Business) private businessRepo: Repository<Business>,
        private configService: ConfigService,
        private riskService: RiskService,
    ) {
        this.bucket = this.configService.getOrThrow('AWS_S3_BUCKET');
        const endpoint = this.configService.get<string>('AWS_ENDPOINT');

        this.s3 = new S3Client({
            region: this.configService.get('AWS_REGION', 'us-east-1'),
            ...(endpoint && {
                endpoint,
                forcePathStyle: true, // Necesario para MinIO
            }),
            credentials: {
                accessKeyId: this.configService.getOrThrow('AWS_ACCESS_KEY_ID'),
                secretAccessKey: this.configService.getOrThrow('AWS_SECRET_ACCESS_KEY'),
            },
        });
    }

    async upload(
        businessId: string,
        file: Express.Multer.File,
        type: string,
        userId: string,
    ): Promise<Document> {
        // Validar que la empresa existe
        const business = await this.businessRepo.findOne({
            where: { id: businessId },
            relations: ['documents'],
        });
        if (!business) throw new NotFoundException('Empresa no encontrada');

        // Validar tipo de documento
        const validTypes = Object.values(DocumentType);
        if (!validTypes.includes(type as DocumentType)) {
            throw new BadRequestException(`Tipo inválido. Debe ser uno de: ${validTypes.join(', ')}`);
        }

        // Subir a S3/MinIO
        const key = `businesses/${businessId}/${type}/${Date.now()}-${file.originalname}`;
        await this.s3.send(new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
            Metadata: { businessId, documentType: type, uploadedBy: userId },
        }));

        const endpoint = this.configService.get<string>('AWS_ENDPOINT');
        const s3Url = endpoint
            ? `${endpoint}/${this.bucket}/${key}`
            : `https://${this.bucket}.s3.amazonaws.com/${key}`;

        // Guardar en DB
        const doc = this.documentRepo.create({
            businessId,
            type: type as DocumentType,
            filename: file.originalname,
            s3Key: key,
            s3Url,
            mimeType: file.mimetype,
            sizeBytes: file.size,
            uploadedBy: { id: userId } as any,
        });
        const saved = await this.documentRepo.save(doc);

        // Recalcular risk score (puede bajar si completó docs)
        const updatedBusiness = await this.businessRepo.findOne({
            where: { id: businessId },
            relations: ['documents'],
        });
        if (updatedBusiness) {
            const { score, details } = await this.riskService.calculate(updatedBusiness);
            updatedBusiness.riskScore = score;
            updatedBusiness.riskDetails = details;
            await this.businessRepo.save(updatedBusiness);
        }

        return saved;
    }

    async findAll(businessId: string): Promise<Document[]> {
        const business = await this.businessRepo.findOne({ where: { id: businessId } });
        if (!business) throw new NotFoundException('Empresa no encontrada');

        return this.documentRepo.find({
            where: { businessId },
            relations: ['uploadedBy'],
            order: { uploadedAt: 'DESC' },
        });
    }

    async getPresignedUrl(id: string): Promise<string> {
        const doc = await this.documentRepo.findOne({ where: { id } });
        if (!doc) throw new NotFoundException('Documento no encontrado');

        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: doc.s3Key,
        });
        return getSignedUrl(this.s3, command, { expiresIn: 3600 });
    }

    async remove(id: string): Promise<{ message: string }> {
        const doc = await this.documentRepo.findOne({
            where: { id },
            relations: ['business', 'business.documents'],
        });
        if (!doc) throw new NotFoundException('Documento no encontrado');

        // Eliminar de S3
        await this.s3.send(new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: doc.s3Key,
        }));

        // Eliminar de DB
        await this.documentRepo.remove(doc);

        // Recalcular risk score
        const business = await this.businessRepo.findOne({
            where: { id: doc.businessId },
            relations: ['documents'],
        });
        if (business) {
            const { score, details } = await this.riskService.calculate(business);
            business.riskScore = score;
            business.riskDetails = details;
            await this.businessRepo.save(business);
        }

        return { message: 'Documento eliminado correctamente' };
    }
}

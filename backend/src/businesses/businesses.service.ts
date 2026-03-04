import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Business } from './entities/business.entity';
import { StatusHistory } from './entities/status-history.entity';
import { CreateBusinessDto } from './dto/create-business.dto';
import { FilterBusinessesDto } from './dto/filter-businesses.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { RiskService } from '../risk/risk.service';
import { CuitValidatorService } from '../cuit-validator/cuit-validator.service';
import { NotificationsService } from '../notifications/notifications.service';
import { User } from '../auth/entities/user.entity';
import { BusinessStatus } from './enums/business-status.enum';
import { Document, DocumentType } from '../documents/entities/document.entity';
import { UploadedBusinessFiles } from './dto/uploaded-files.dto';

@Injectable()
export class BusinessesService {
  constructor(
    @InjectRepository(Business) private businessRepo: Repository<Business>,
    @InjectRepository(Document) private documentRepo: Repository<Document>,
    @InjectRepository(StatusHistory) private historyRepo: Repository<StatusHistory>,
    private riskService: RiskService,
    private cuitValidatorService: CuitValidatorService,
    private notificationsService: NotificationsService,
  ) { }

  async create(dto: CreateBusinessDto, user: User, files: UploadedBusinessFiles): Promise<Business> {
    // 1. Validate Tax ID via microservice
    const validation = await this.cuitValidatorService.validate(dto.taxId, dto.taxIdType);
    if (!validation.valid) {
      throw new BadRequestException(`Invalid Tax ID: ${validation.error}`);
    }

    // 2. Create company
    const business = this.businessRepo.create({ ...dto, createdBy: user });
    const saved = await this.businessRepo.save(business);

    // 3. Process optional documents
    const docTypeMap: Record<string, DocumentType> = {
      fiscal_certificate: DocumentType.FISCAL_CERTIFICATE,
      registration_certificate: DocumentType.REGISTRATION_CERTIFICATE,
      insurance_policy: DocumentType.INSURANCE_POLICY,
    };

    const savedDocs: Document[] = [];
    if (files) {
      for (const [key, enumValue] of Object.entries(docTypeMap)) {
        const file = files[key as keyof UploadedBusinessFiles]?.[0];
        if (!file) continue;

        const doc = this.documentRepo.create({
          business: saved,
          businessId: saved.id,
          type: enumValue,
          filename: file.originalname,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          s3Key: '',   // pending upload to S3
          s3Url: '',   // pending upload to S3
          uploadedBy: user,
        });
        savedDocs.push(await this.documentRepo.save(doc));
      }
    }

    // 4. Calculate initial risk score (with documents if any)
    saved.documents = savedDocs;
    const { score, details } = await this.riskService.calculate(saved);
    saved.riskScore = score;
    saved.riskDetails = details;

    // 5. Auto-move to IN_REVIEW if score > 70
    const initialStatus = score > 70 ? BusinessStatus.IN_REVIEW : BusinessStatus.PENDING;
    saved.status = initialStatus;
    await this.businessRepo.save(saved);

    // 6. Register in status_history
    await this.historyRepo.save({
      business: saved,
      fromStatus: null,
      toStatus: initialStatus,
      changedBy: user,
      notes: `Company created. Risk score: ${score}`,
    });

    // 7. Notify via WebSocket
    this.notificationsService.notifyStatusChange(saved.id, null, initialStatus, saved.name);

    return saved;
  }

  async findAll(filters: FilterBusinessesDto): Promise<{ data: Business[]; total: number }> {
    const query = this.businessRepo
      .createQueryBuilder('b')
      .leftJoinAndSelect('b.createdBy', 'user')
      .leftJoinAndSelect('b.documents', 'docs');

    if (filters.name) {
      query.andWhere('b.name ILIKE :name', { name: `%${filters.name}%` });
    }
    if (filters.status) {
      query.andWhere('b.status = :status', { status: filters.status });
    }
    if (filters.country) {
      query.andWhere('b.country = :country', { country: filters.country });
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('b.createdAt', 'DESC')
      .getManyAndCount();

    return { data, total };
  }

  async findOne(id: string): Promise<Business> {
    const business = await this.businessRepo.findOne({
      where: { id },
      relations: ['createdBy', 'documents', 'documents.uploadedBy', 'statusHistory', 'statusHistory.changedBy'],
      order: { statusHistory: { changedAt: 'ASC' } },
    });
    if (!business) throw new NotFoundException('Company not found');
    return business;
  }

  async findOneOrFail(id: string): Promise<Business> {
    const business = await this.businessRepo.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!business) throw new NotFoundException('Company not found');
    return business;
  }

  async findAllSimple(): Promise<{ id: string; name: string }[]> {
    const businesses = await this.businessRepo.find({
      select: { id: true, name: true },
      order: { name: 'ASC' },
    });

    return businesses.map((b) => ({ id: b.id, name: b.name }));
  }

  async updateStatus(id: string, dto: UpdateStatusDto, user: User): Promise<Business> {
    const business = await this.findOneOrFail(id);
    const fromStatus = business.status;
    business.status = dto.status;
    await this.businessRepo.save(business);

    await this.historyRepo.save({
      business,
      fromStatus,
      toStatus: dto.status,
      changedBy: user,
      notes: dto.notes,
    });

    // Notify via WebSocket and log
    this.notificationsService.notifyStatusChange(business.id, fromStatus, dto.status, business.name);

    return this.findOne(id);
  }

  async recalculateRisk(id: string): Promise<{ score: number; details: Record<string, any> }> {
    const business = await this.businessRepo.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!business) throw new NotFoundException('Company not found');

    const { score, details } = await this.riskService.calculate(business);
    business.riskScore = score;
    business.riskDetails = details;
    await this.businessRepo.save(business);

    return { score, details };
  }
}

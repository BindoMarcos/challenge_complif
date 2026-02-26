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

@Injectable()
export class BusinessesService {
  constructor(
    @InjectRepository(Business) private businessRepo: Repository<Business>,
    @InjectRepository(StatusHistory) private historyRepo: Repository<StatusHistory>,
    private riskService: RiskService,
    private cuitValidatorService: CuitValidatorService,
    private notificationsService: NotificationsService,
  ) { }

  async create(dto: CreateBusinessDto, user: User): Promise<Business> {
    // 1. Validar CUIT/RFC via microservicio
    const validation = await this.cuitValidatorService.validate(dto.taxId, dto.taxIdType);
    if (!validation.valid) {
      throw new BadRequestException(`Tax ID inválido: ${validation.error}`);
    }

    // 2. Crear la empresa
    const business = this.businessRepo.create({ ...dto, createdBy: user });
    const saved = await this.businessRepo.save(business);

    // 3. Calcular risk score inicial (sin documentos aún)
    saved.documents = [];
    const { score, details } = await this.riskService.calculate(saved);
    saved.riskScore = score;
    saved.riskDetails = details;

    // 4. Auto-mover a IN_REVIEW si score > 70
    const initialStatus = score > 70 ? BusinessStatus.IN_REVIEW : BusinessStatus.PENDING;
    saved.status = initialStatus;
    await this.businessRepo.save(saved);

    // 5. Registrar en status_history
    await this.historyRepo.save({
      business: saved,
      fromStatus: null,
      toStatus: initialStatus,
      changedBy: user,
      notes: `Empresa creada. Risk score: ${score}`,
    });

    // 6. Notificar via WebSocket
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
    if (!business) throw new NotFoundException('Empresa no encontrada');
    return business;
  }

  async findOneOrFail(id: string): Promise<Business> {
    const business = await this.businessRepo.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!business) throw new NotFoundException('Empresa no encontrada');
    return business;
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

    // Notificar via WebSocket y log
    this.notificationsService.notifyStatusChange(business.id, fromStatus, dto.status, business.name);

    return this.findOne(id);
  }

  async recalculateRisk(id: string): Promise<{ score: number; details: Record<string, any> }> {
    const business = await this.businessRepo.findOne({
      where: { id },
      relations: ['documents'],
    });
    if (!business) throw new NotFoundException('Empresa no encontrada');

    const { score, details } = await this.riskService.calculate(business);
    business.riskScore = score;
    business.riskDetails = details;
    await this.businessRepo.save(business);

    return { score, details };
  }
}

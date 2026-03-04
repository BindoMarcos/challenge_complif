import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Faculty } from './entities/faculty.entity';
import { SignatureSchema } from './entities/signature-schema.entity';
import { Group } from './entities/group.entity';
import { Rule } from './entities/rule.entity';
import { RuleOption } from './entities/rule-option.entity';
import { RuleOptionRequirement } from './entities/rule-option-requirement.entity';
import { SignatureRequest, SignatureRequestStatus } from './entities/signature-request.entity';
import { Combination, CombinationStatus } from './entities/combination.entity';
import { CombinationRequirement } from './entities/combination-requirement.entity';
import { SignatureEvent } from './entities/signature-event.entity';
import { Signer } from './entities/signer.entity';
import { CreateSignatureRequestDto } from './dto/create-signature-request.dto';
import { RegisterSignatureDto } from './dto/register-signature.dto';

@Injectable()
export class SignaturesService {
  constructor(
    @InjectRepository(Faculty) private facultyRepo: Repository<Faculty>,
    @InjectRepository(SignatureSchema) private schemaRepo: Repository<SignatureSchema>,
    @InjectRepository(Group) private groupRepo: Repository<Group>,
    @InjectRepository(Rule) private ruleRepo: Repository<Rule>,
    @InjectRepository(RuleOption) private optionRepo: Repository<RuleOption>,
    @InjectRepository(RuleOptionRequirement) private reqRepo: Repository<RuleOptionRequirement>,
    @InjectRepository(SignatureRequest) private sigReqRepo: Repository<SignatureRequest>,
    @InjectRepository(Combination) private combRepo: Repository<Combination>,
    @InjectRepository(CombinationRequirement) private combReqRepo: Repository<CombinationRequirement>,
    @InjectRepository(SignatureEvent) private eventRepo: Repository<SignatureEvent>,
    @InjectRepository(Signer) private signerRepo: Repository<Signer>,
  ) { }

  async listFaculties() {
    return this.facultyRepo.find({ where: { isActive: true } });
  }

  async createSchema(dto: { accountId: string; name: string; description?: string }) {
    return this.schemaRepo.save(dto);
  }

  async listSchemas(accountId?: string) {
    return this.schemaRepo.find({
      where: accountId ? { accountId } : {},
      relations: ['groups', 'rules', 'rules.faculty'],
      order: { createdAt: 'DESC' },
    });
  }

  async getSchema(id: string) {
    const schema = await this.schemaRepo.findOne({
      where: { id },
      relations: ['groups', 'groups.signers', 'rules', 'rules.faculty', 'rules.options', 'rules.options.requirements', 'rules.options.requirements.group', 'rules.options.requirements.group.signers'],
    });
    if (!schema) throw new NotFoundException('Schema not found');
    return schema;
  }

  async addGroup(schemaId: string, dto: { name: string; description?: string }) {
    const schema = await this.schemaRepo.findOne({ where: { id: schemaId } });
    if (!schema) throw new NotFoundException('Schema not found');
    return this.groupRepo.save({ schemaId, ...dto });
  }

  async createRule(schemaId: string, dto: { facultyId: string; description?: string; options: { requirements: { groupId: string; requiredCount: number }[] }[] }) {
    const schema = await this.schemaRepo.findOne({ where: { id: schemaId } });
    if (!schema) throw new NotFoundException('Schema not found');

    const rule = await this.ruleRepo.save({ schema, faculty: { id: dto.facultyId }, description: dto.description });
    for (const optDto of dto.options) {
      const option = await this.optionRepo.save({ rule });
      for (const reqDto of optDto.requirements) {
        await this.reqRepo.save({ ruleOption: option, group: { id: reqDto.groupId }, requiredCount: reqDto.requiredCount });
      }
    }

    return this.ruleRepo.findOne({ where: { id: rule.id }, relations: ['options', 'options.requirements', 'options.requirements.group', 'faculty'] });
  }

  async createSignatureRequest(dto: CreateSignatureRequestDto, userId: string) {
    const rule = await this.ruleRepo.findOne({
      where: { schema: { id: dto.schemaId }, faculty: { id: dto.facultyId } },
      relations: ['options', 'options.requirements', 'options.requirements.group'],
    });
    if (!rule) throw new BadRequestException('No rule defined for this faculty in this schema');

    const sigReq = await this.sigReqRepo.save({
      account: { id: dto.accountId },
      faculty: { id: dto.facultyId },
      schema: { id: dto.schemaId },
      documentRef: dto.documentRef,
      createdBy: { id: userId },
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
    });

    // Create combinations for each rule option
    for (const option of rule.options) {
      const combo = await this.combRepo.save({ signatureRequest: sigReq, ruleOption: option });
      for (const req of option.requirements) {
        await this.combReqRepo.save({
          combination: combo,
          group: { id: req.group?.id || (req as any).groupId },
          requiredCount: req.requiredCount,
          fulfilledCount: 0,
        });
      }
    }

    return this.getSignatureRequest(sigReq.id);
  }

  async getSignatureRequest(id: string) {
    const req = await this.sigReqRepo.findOne({
      where: { id },
      relations: [
        'account', 'faculty', 'schema', 'schema.groups', 'schema.groups.signers',
        'combinations', 'combinations.ruleOption', 'combinations.requirements', 'combinations.requirements.group',
        'events', 'events.signer', 'events.signer.group', 'events.signer.user',
      ],
    });
    if (!req) throw new NotFoundException('Signature request not found');

    // Serialize events with flat fields expected by the frontend
    const serialized = {
      ...req,
      events: (req.events ?? []).map((e) => ({
        id: e.id,
        signerId: e.signer?.id,
        signerName: e.signer?.user?.name ?? e.signer?.id ?? 'Unknown',
        groupId: e.signer?.group?.id,
        groupName: e.signer?.group?.name ?? 'Unknown',
        signedAt: e.signedAt,
        ipAddress: e.ipAddress,
        signatureHash: e.signatureHash,
      })),
    };

    return serialized;
  }

  async listSignatureRequests(accountId?: string, status?: string, page = 1, limit = 20) {
    const where: any = {};
    if (accountId) where.account = { id: accountId };
    if (status) where.status = status;

    const [items, total] = await this.sigReqRepo.findAndCount({
      where,
      relations: ['account', 'faculty', 'schema'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async registerSignature(requestId: string, dto: RegisterSignatureDto) {
    const sigReq = await this.sigReqRepo.findOne({
      where: { id: requestId },
      relations: ['combinations', 'combinations.requirements', 'combinations.requirements.group', 'events'],
    });
    if (!sigReq) throw new NotFoundException('Signature request not found');
    if (sigReq.status === SignatureRequestStatus.COMPLETED) throw new BadRequestException('The signature request has already been completed');
    if (sigReq.status === SignatureRequestStatus.CANCELLED || sigReq.status === SignatureRequestStatus.EXPIRED) {
      throw new BadRequestException(`The signature request is ${sigReq.status}`);
    }

    // Check signer hasn't already signed
    const prevEvents = await this.eventRepo.find({ where: { signatureRequest: { id: requestId } }, relations: ['signer'] });
    const alreadySigned = prevEvents.some((e) => e.signer?.id === dto.signerId);
    if (alreadySigned) throw new BadRequestException('This signer has already signed this request');

    const signer = await this.signerRepo.findOne({ where: { id: dto.signerId }, relations: ['group', 'user'] });
    if (!signer) throw new NotFoundException('Signer not found');

    // Register the event
    await this.eventRepo.save({
      signatureRequest: sigReq,
      signer,
      ipAddress: dto.ipAddress,
      signatureHash: dto.signatureHash,
    });

    // Update status to in_progress
    if (sigReq.status === SignatureRequestStatus.PENDING || sigReq.status === SignatureRequestStatus.IN_PROGRESS) {
      if (sigReq.status === SignatureRequestStatus.PENDING) {
        sigReq.status = SignatureRequestStatus.IN_PROGRESS;
        await this.sigReqRepo.save(sigReq);
      }
    }

    // Update combination requirements
    for (const combo of sigReq.combinations) {
      if (combo.status !== CombinationStatus.POSSIBLE) continue;

      for (const req of combo.requirements) {
        if (req.group.id === signer.groupId) {
          req.fulfilledCount += 1;
          await this.combReqRepo.save(req);
        }
      }

      // Check if this combination is now fulfilled
      const allFulfilled = combo.requirements.every((r) => r.fulfilledCount >= r.requiredCount);
      if (allFulfilled) {
        combo.status = CombinationStatus.FULFILLED;
        await this.combRepo.save(combo);

        // Mark request as completed
        sigReq.status = SignatureRequestStatus.COMPLETED;
        await this.sigReqRepo.save(sigReq);
        break;
      }
    }

    return this.getSignatureRequest(requestId);
  }

  async getCombinations(requestId: string) {
    return this.combRepo.find({
      where: { signatureRequest: { id: requestId } },
      relations: ['ruleOption', 'requirements', 'requirements.group'],
    });
  }
}
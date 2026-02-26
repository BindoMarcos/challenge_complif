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
  ) {}

  async listFaculties() {
    return this.facultyRepo.find({ where: { isActive: true } });
  }

  async createSchema(dto: { accountId: string; name: string; description?: string }) {
    return this.schemaRepo.save(dto);
  }

  async getSchema(id: string) {
    const schema = await this.schemaRepo.findOne({
      where: { id },
      relations: ['groups', 'groups.signers', 'rules', 'rules.faculty', 'rules.options', 'rules.options.requirements', 'rules.options.requirements.group'],
    });
    if (!schema) throw new NotFoundException('Schema no encontrado');
    return schema;
  }

  async addGroup(schemaId: string, dto: { name: string; description?: string }) {
    const schema = await this.schemaRepo.findOne({ where: { id: schemaId } });
    if (!schema) throw new NotFoundException('Schema no encontrado');
    return this.groupRepo.save({ schemaId, ...dto });
  }

  async createRule(schemaId: string, dto: { facultyId: string; description?: string; options: { requirements: { groupId: string; requiredCount: number }[] }[] }) {
    const schema = await this.schemaRepo.findOne({ where: { id: schemaId } });
    if (!schema) throw new NotFoundException('Schema no encontrado');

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
    // Find the rule for this schema + faculty
    const rule = await this.ruleRepo.findOne({
      where: { schema: { id: dto.schemaId }, faculty: { id: dto.facultyId } },
      relations: ['options', 'options.requirements'],
    });
    if (!rule) throw new BadRequestException('No hay regla definida para esta facultad en este schema');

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
      relations: ['account', 'faculty', 'combinations', 'combinations.ruleOption', 'combinations.requirements', 'combinations.requirements.group', 'events', 'events.signer'],
    });
    if (!req) throw new NotFoundException('Solicitud de firma no encontrada');
    return req;
  }

  async registerSignature(requestId: string, dto: RegisterSignatureDto) {
    const sigReq = await this.sigReqRepo.findOne({
      where: { id: requestId },
      relations: ['combinations', 'combinations.requirements', 'combinations.requirements.group', 'events'],
    });
    if (!sigReq) throw new NotFoundException('Solicitud no encontrada');
    if (sigReq.status === SignatureRequestStatus.COMPLETED) throw new BadRequestException('La solicitud ya fue completada');

    // Check signer hasn't already signed
    const alreadySigned = sigReq.events?.some((e) => (e as any).signer?.id === dto.signerId || (e as any).signerId === dto.signerId);
    if (alreadySigned) throw new BadRequestException('Este firmante ya firmó esta solicitud');

    const signer = await this.signerRepo.findOne({ where: { id: dto.signerId }, relations: ['group'] });
    if (!signer) throw new NotFoundException('Firmante no encontrado');

    // Register the event
    await this.eventRepo.save({
      signatureRequest: sigReq,
      signer,
      ipAddress: dto.ipAddress,
      signatureHash: dto.signatureHash,
    });

    // Update status to in_progress
    if (sigReq.status === SignatureRequestStatus.PENDING) {
      sigReq.status = SignatureRequestStatus.IN_PROGRESS;
      await this.sigReqRepo.save(sigReq);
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

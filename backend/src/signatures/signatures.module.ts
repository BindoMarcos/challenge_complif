import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignaturesController } from './signatures.controller';
import { SignaturesService } from './signatures.service';
import { Faculty } from './entities/faculty.entity';
import { SignatureSchema } from './entities/signature-schema.entity';
import { Group } from './entities/group.entity';
import { Signer } from './entities/signer.entity';
import { Rule } from './entities/rule.entity';
import { RuleOption } from './entities/rule-option.entity';
import { RuleOptionRequirement } from './entities/rule-option-requirement.entity';
import { SignatureRequest } from './entities/signature-request.entity';
import { Combination } from './entities/combination.entity';
import { CombinationRequirement } from './entities/combination-requirement.entity';
import { SignatureEvent } from './entities/signature-event.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Faculty, SignatureSchema, Group, Signer,
      Rule, RuleOption, RuleOptionRequirement,
      SignatureRequest, Combination, CombinationRequirement, SignatureEvent,
    ]),
  ],
  controllers: [SignaturesController],
  providers: [SignaturesService],
  exports: [SignaturesService],
})
export class SignaturesModule {}

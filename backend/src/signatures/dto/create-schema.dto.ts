import { IsString, IsOptional, IsUUID, IsArray, ValidateNested, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSchemaDto {
  @ApiProperty() @IsUUID() accountId: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
}

export class CreateGroupDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
}

export class RequirementDto {
  @ApiProperty() @IsUUID() groupId: string;
  @ApiProperty() @IsInt() requiredCount: number;
}

export class OptionDto {
  @ApiProperty({ type: [RequirementDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequirementDto)
  requirements: RequirementDto[];
}

export class CreateRuleDto {
  @ApiProperty() @IsUUID() facultyId: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;

  @ApiProperty({ type: [OptionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options: OptionDto[];
}


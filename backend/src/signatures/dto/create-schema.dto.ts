import { IsString, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSchemaDto {
  @ApiProperty() @IsUUID() accountId: string;
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
}

export class CreateGroupDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
}

export class CreateRuleDto {
  @ApiProperty() @IsUUID() facultyId: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
  @ApiProperty({ type: 'array', description: 'Array of options, each with requirements' })
  options: { requirements: { groupId: string; requiredCount: number }[] }[];
}

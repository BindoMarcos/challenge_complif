import { IsUUID, IsOptional, IsString, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSignatureRequestDto {
  @ApiProperty({ description: 'ID de la cuenta (empresa)' })
  @IsUUID()
  accountId: string;

  @ApiProperty({ description: 'ID de la facultad requerida' })
  @IsUUID()
  facultyId: string;

  @ApiProperty({ description: 'ID del schema de firma' })
  @IsUUID()
  schemaId: string;

  @ApiProperty({ required: false, description: 'Referencia al documento (ej: URL S3)' })
  @IsOptional()
  @IsString()
  documentRef?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

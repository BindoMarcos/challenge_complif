import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BusinessStatus } from '../enums/business-status.enum';

export class UpdateStatusDto {
    @ApiProperty({ enum: BusinessStatus, example: 'approved' })
    @IsEnum(BusinessStatus)
    status: BusinessStatus;

    @ApiProperty({ required: false, example: 'Documentación completa y válida' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    notes?: string;
}
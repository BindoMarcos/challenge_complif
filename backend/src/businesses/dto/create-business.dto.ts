import { IsString, IsEnum, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BusinessIndustry } from '../enums/business-industry.enum';

export class CreateBusinessDto {
  @ApiProperty({ example: 'TechCorp SA' })
  @IsString()
  @IsNotEmpty()
  @Length(2, 255)
  name: string;

  @ApiProperty({ example: '30-71234567-9' })
  @IsString()
  @IsNotEmpty()
  taxId: string;

  @ApiProperty({ example: 'CUIT', enum: ['CUIT', 'RFC', 'RUT', 'NIF'] })
  @IsString()
  taxIdType: string;

  @ApiProperty({ example: 'AR', description: 'ISO 3166-1 alpha-2' })
  @IsString()
  @Length(2, 2)
  country: string;

  @ApiProperty({ enum: BusinessIndustry })
  @IsEnum(BusinessIndustry)
  industry: BusinessIndustry;
}

import { Controller, Get, Post, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SignaturesService } from './signatures.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateSignatureRequestDto } from './dto/create-signature-request.dto';
import { RegisterSignatureDto } from './dto/register-signature.dto';
import { CreateSchemaDto, CreateGroupDto, CreateRuleDto } from './dto/create-schema.dto';

@ApiTags('signatures')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class SignaturesController {
  constructor(private signaturesService: SignaturesService) {}

  @Get('faculties')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Listar facultades disponibles' })
  listFaculties() {
    return this.signaturesService.listFaculties();
  }

  @Post('signature-schemas')
  @Roles('admin')
  @ApiOperation({ summary: 'Crear esquema de firma para una cuenta' })
  createSchema(@Body() dto: CreateSchemaDto) {
    return this.signaturesService.createSchema(dto);
  }

  @Get('signature-schemas/:id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Detalle de esquema con grupos y reglas' })
  getSchema(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getSchema(id);
  }

  @Post('signature-schemas/:id/groups')
  @Roles('admin')
  @ApiOperation({ summary: 'Agregar grupo al esquema' })
  addGroup(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateGroupDto) {
    return this.signaturesService.addGroup(id, dto);
  }

  @Post('signature-schemas/:id/rules')
  @Roles('admin')
  @ApiOperation({ summary: 'Configurar regla de firma' })
  createRule(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateRuleDto) {
    return this.signaturesService.createRule(id, dto);
  }

  @Post('signature-requests')
  @Roles('admin')
  @ApiOperation({ summary: 'Crear solicitud de firma' })
  createRequest(@Body() dto: CreateSignatureRequestDto, @CurrentUser() user: any) {
    return this.signaturesService.createSignatureRequest(dto, user.id);
  }

  @Get('signature-requests/:id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Ver estado de solicitud de firma' })
  getRequest(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getSignatureRequest(id);
  }

  @Post('signature-requests/:id/sign')
  @Roles('admin')
  @ApiOperation({ summary: 'Registrar firma' })
  sign(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RegisterSignatureDto) {
    return this.signaturesService.registerSignature(id, dto);
  }

  @Get('signature-requests/:id/combinations')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Listar combinatorias posibles/cumplidas' })
  getCombinations(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getCombinations(id);
  }
}

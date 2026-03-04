import { Controller, Get, Post, Param, Body, UseGuards, ParseUUIDPipe, Query } from '@nestjs/common';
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
  constructor(private signaturesService: SignaturesService) { }

  @Get('faculties')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List available faculties' })
  listFaculties() {
    return this.signaturesService.listFaculties();
  }

  @Post('signature-schemas')
  @Roles('admin')
  @ApiOperation({ summary: 'Create signature schema for an account' })
  createSchema(@Body() dto: CreateSchemaDto) {
    return this.signaturesService.createSchema(dto);
  }

  @Get('signature-schemas')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List signature schemas' })
  listSchemas(@Query('accountId') accountId?: string) {
    return this.signaturesService.listSchemas(accountId);
  }

  @Get('signature-schemas/:id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get signature schema details' })
  getSchema(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getSchema(id);
  }

  @Post('signature-schemas/:id/groups')
  @Roles('admin')
  @ApiOperation({ summary: 'Add group to schema' })
  addGroup(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateGroupDto) {
    return this.signaturesService.addGroup(id, dto);
  }

  @Post('signature-schemas/:id/rules')
  @Roles('admin')
  @ApiOperation({ summary: 'Create signature rule' })
  createRule(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateRuleDto) {
    return this.signaturesService.createRule(id, dto);
  }

  @Post('signature-requests')
  @Roles('admin')
  @ApiOperation({ summary: 'Create signature request' })
  createRequest(@Body() dto: CreateSignatureRequestDto, @CurrentUser() user: any) {
    return this.signaturesService.createSignatureRequest(dto, user.id);
  }

  @Get('signature-requests')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List signature requests' })
  listRequests(
    @Query('accountId') accountId?: string,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.signaturesService.listSignatureRequests(
      accountId,
      status,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('signature-requests/:id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get signature request status' })
  getRequest(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getSignatureRequest(id);
  }

  @Post('signature-requests/:id/sign')
  @Roles('admin')
  @ApiOperation({ summary: 'Register signature' })
  sign(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RegisterSignatureDto) {
    return this.signaturesService.registerSignature(id, dto);
  }

  @Get('signature-requests/:id/combinations')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get possible/completed combinations' })
  getCombinations(@Param('id', ParseUUIDPipe) id: string) {
    return this.signaturesService.getCombinations(id);
  }
}
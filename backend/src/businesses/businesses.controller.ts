import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards, ParseUUIDPipe, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { FilterBusinessesDto } from './dto/filter-businesses.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { UploadedBusinessFiles } from './dto/uploaded-files.dto';

@ApiTags('businesses')
@Controller('businesses')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BusinessesController {
  constructor(private businessesService: BusinessesService) { }

  @Get('simple')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List companies simple (only id and name)' })
  findAllSimple() {
    return this.businessesService.findAllSimple();
  }

  @Post()
  @Roles('admin')
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'fiscal_certificate', maxCount: 1 },
    { name: 'registration_certificate', maxCount: 1 },
    { name: 'insurance_policy', maxCount: 1 },
  ]))
  create(
    @Body() dto: CreateBusinessDto,
    @UploadedFiles() files: UploadedBusinessFiles,
    @CurrentUser() user: any
  ) {
    return this.businessesService.create(dto, user, files);
  }

  @Get()
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'List companies with filters and pagination' })
  findAll(@Query() filters: FilterBusinessesDto) {
    return this.businessesService.findAll(filters);
  }

  @Get(':id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Company details' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.businessesService.findOne(id);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Change company status (only admin)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.businessesService.updateStatus(id, dto, user);
  }

  @Get(':id/risk')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Calculate/recalculate risk score' })
  getRisk(@Param('id', ParseUUIDPipe) id: string) {
    return this.businessesService.recalculateRisk(id);
  }
}

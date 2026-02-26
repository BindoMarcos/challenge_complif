import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BusinessesService } from './businesses.service';
import { CreateBusinessDto } from './dto/create-business.dto';
import { FilterBusinessesDto } from './dto/filter-businesses.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('businesses')
@Controller('businesses')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BusinessesController {
  constructor(private businessesService: BusinessesService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear empresa (solo admin)' })
  create(@Body() dto: CreateBusinessDto, @CurrentUser() user: any) {
    return this.businessesService.create(dto, user);
  }

  @Get()
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Listar empresas con filtros y paginación' })
  findAll(@Query() filters: FilterBusinessesDto) {
    return this.businessesService.findAll(filters);
  }

  @Get(':id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Detalle de empresa' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.businessesService.findOne(id);
  }

  @Patch(':id/status')
  @Roles('admin')
  @ApiOperation({ summary: 'Cambiar estado de empresa (solo admin)' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.businessesService.updateStatus(id, dto, user);
  }

  @Get(':id/risk')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Calcular/recalcular risk score' })
  getRisk(@Param('id', ParseUUIDPipe) id: string) {
    return this.businessesService.recalculateRisk(id);
  }
}

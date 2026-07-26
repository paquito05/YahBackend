import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/access-control/auth/guards/jwt-auth.guard';
import { CompaniesService } from './companies.service';
import { UpdateCompanyDto, CreateCompanyDto } from './dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';

@ApiTags('Companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear empresa' })
  @ApiBody({ type: CreateCompanyDto })
  create(@Body() dto: CreateCompanyDto) {
    return this.companiesService.create(dto);
  }

  @Post('branch')
  @ApiOperation({ summary: 'Crear sucursal asociada al usuario actual' })
  @ApiBody({ type: CreateCompanyDto })
  createBranch(@Body() dto: CreateCompanyDto, @Req() req: any) {
    return this.companiesService.create(dto, req.user.sub);
  }

  @Get('metrics/all')
  @ApiOperation({ summary: 'Obtener métricas de todas las empresas' })
  getMetrics() {
    return this.companiesService.getCompaniesMetrics();
  }

  @Get()
  @ApiOperation({ summary: 'Listar empresas' })
  findAll() {
    return this.companiesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener empresa por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar empresa' })
  @ApiBody({ type: UpdateCompanyDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCompanyDto) {
    return this.companiesService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar empresa' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.remove(id);
  }

  //------Membership

  @Post('membership')
  @ApiOperation({ summary: 'Asignar usuario a empresa' })
  @ApiBody({ type: CreateMembershipDto })
  createMembership(@Body() dto: CreateMembershipDto) {
    return this.companiesService.createMembership(dto);
  }

  @Get('membership')
  @ApiOperation({ summary: 'Listar memberships' })
  findAllMembership() {
    return this.companiesService.findAllMembership();
  }

  @Get('membership/:id')
  @ApiOperation({ summary: 'Obtener membership por ID' })
  findOneMembership(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.findOneMembership(id);
  }

  @Patch('membership/:id')
  @ApiOperation({ summary: 'Actualizar membership' })
  @ApiBody({ type: UpdateMembershipDto })
  updateMembership(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMembershipDto,
  ) {
    return this.companiesService.updateMembership(id, dto);
  }

  @Delete('membership/:id')
  @ApiOperation({ summary: 'Eliminar membership' })
  removeMembership(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.removeMembership(id);
  }
}

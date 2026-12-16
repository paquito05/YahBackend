import { Permission } from 'src/modules/access-control/auth/decorators/permission.decorator';
import { CurrentUser } from '../../access-control/auth/decorators/current-user.decorator';
import { WorkspaceUser } from '../../access-control/auth/authorization.service';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { UpdateCompanyDto, CreateCompanyDto } from './dto';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';

@ApiTags('Companies')
@ApiBearerAuth()
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Permission('system.admin')
  @Post()
  @ApiOperation({ summary: 'Crear empresa' })
  @ApiBody({ type: CreateCompanyDto })
  create(@Body() dto: CreateCompanyDto) {
    return this.companiesService.create(dto);
  }

  @Permission('workspace.sucursales', 'companies.manage')
  @Post('branch')
  @ApiOperation({ summary: 'Crear sucursal asociada al usuario actual' })
  @ApiBody({ type: CreateCompanyDto })
  createBranch(@Body() dto: CreateCompanyDto, @Req() req: any) {
    return this.companiesService.create(dto, req.user.sub);
  }

  @Permission('system.admin')
  @Get('metrics/all')
  @ApiOperation({ summary: 'Obtener métricas de todas las empresas' })
  getMetrics() {
    return this.companiesService.getCompaniesMetrics();
  }

  @Get()
  @ApiOperation({ summary: 'Listar empresas' })
  findAll(@CurrentUser() user: WorkspaceUser) {
    return this.companiesService.findAll(user);
  }

  @Permission('system.admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar empresa' })
  @ApiBody({ type: UpdateCompanyDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCompanyDto) {
    return this.companiesService.update(id, dto);
  }

  @Permission('system.admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar empresa' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.remove(id);
  }

  //------Membership

  @Permission('system.admin')
  @Post('membership')
  @ApiOperation({ summary: 'Asignar usuario a empresa' })
  @ApiBody({ type: CreateMembershipDto })
  createMembership(@Body() dto: CreateMembershipDto) {
    return this.companiesService.createMembership(dto);
  }

  @Permission('system.admin')
  @Get('membership')
  @ApiOperation({ summary: 'Listar memberships' })
  findAllMembership() {
    return this.companiesService.findAllMembership();
  }

  @Permission('system.admin')
  @Get('membership/:id')
  @ApiOperation({ summary: 'Obtener membership por ID' })
  findOneMembership(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.findOneMembership(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener empresa por ID' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: WorkspaceUser) {
    return this.companiesService.findOne(id, user);
  }

  @Permission('system.admin')
  @Patch('membership/:id')
  @ApiOperation({ summary: 'Actualizar membership' })
  @ApiBody({ type: UpdateMembershipDto })
  updateMembership(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMembershipDto,
  ) {
    return this.companiesService.updateMembership(id, dto);
  }

  @Permission('system.admin')
  @Delete('membership/:id')
  @ApiOperation({ summary: 'Eliminar membership' })
  removeMembership(@Param('id', ParseIntPipe) id: number) {
    return this.companiesService.removeMembership(id);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Permission } from '../auth/decorators/permission.decorator';
import { WorkspaceUser } from '../auth/authorization.service';
import { User } from './entities/user.entity';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiBearerAuth('access-token')
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Permission('users.manage')
  @Post()
  create(@Body() dto: CreateUserDto, @CurrentUser() user: WorkspaceUser) {
    return this.usersService.create(dto, user);
  }

  @Get('profile')
  async getProfile(@CurrentUser() user: WorkspaceUser) {
    return this.withoutPassword(await this.usersService.findOne(user.sub));
  }

  @Permission('system.admin')
  @Get()
  async findAll() {
    return (await this.usersService.findAll()).map(this.withoutPassword);
  }

  @Permission('users.manage')
  @Get('company')
  async findUserByCompany(@CurrentUser() user: WorkspaceUser, @Query('companyId') companyId?: string) {
    const targetCompanyId = companyId ? Number(companyId) : user.companyId;
    if (!Number.isSafeInteger(targetCompanyId) || targetCompanyId < 1 ||
        (!user.isSuperAdmin && targetCompanyId !== user.companyId)) {
      throw new ForbiddenException('La consulta pertenece a otra empresa');
    }
    return (await this.usersService.findUserByCompany(targetCompanyId)).map(this.withoutPassword);
  }

  @Permission('users.manage')
  @Get(':id')
  async findOne(@Param('id') id: number, @CurrentUser() actor: WorkspaceUser) {
    return this.withoutPassword(await this.usersService.findOne(+id, actor));
  }

  @Permission('users.manage')
  @Put(':id')
  update(@Param('id') id: number, @Body() dto: UpdateUserDto, @CurrentUser() user: WorkspaceUser) {
    return this.usersService.update(+id, dto, user);
  }

  @Permission('users.manage')
  @Delete(':id')
  async remove(@Param('id') id: number, @CurrentUser() actor: WorkspaceUser) {
    return this.withoutPassword(await this.usersService.remove(+id, actor));
  }

  private withoutPassword({ passwordHash, ...user }: User) {
    return user;
  }
}

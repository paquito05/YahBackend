import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { MenusService } from './menus.service';

@Controller('cartas')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  create(@Body() createMenuDto: any) {
    return this.menusService.create(createMenuDto);
  }

  @Get()
  findAll(@Query('companyId') companyId: string) {
    if (companyId) {
      return this.menusService.findAllByCompany(+companyId);
    }
    // Si no hay companyId, se podría lanzar error o buscar global
    return this.menusService.findAllByCompany(1); // Default for now
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menusService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMenuDto: any) {
    return this.menusService.update(+id, updateMenuDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menusService.remove(+id);
  }

  @Post(':id/products/:productId')
  addProduct(
    @Param('id') id: string,
    @Param('productId') productId: string,
  ) {
    return this.menusService.addProductToMenu(+id, +productId);
  }

  @Delete(':id/products/:productId')
  removeProduct(
    @Param('id') id: string,
    @Param('productId') productId: string,
  ) {
    return this.menusService.removeProductFromMenu(+id, +productId);
  }
}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenusService } from './menus.service';
import { MenusController } from './menus.controller';
import { Carta } from './entities/carta.entity';
import { Product } from '../products/entities/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Carta, Product])],
  controllers: [MenusController],
  providers: [MenusService],
  exports: [MenusService],
})
export class CatalogMenusModule {}

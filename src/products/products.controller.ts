import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import {ProductsService} from './products.service'
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateProducts } from './dto/create-products.dto';
import { updateProducts } from './dto/update-products.dto';


@ApiTags('Products')
@Controller('products')
export class ProductsController {

    constructor(private readonly productServices:ProductsService){}

    @Get()
    @ApiOperation({summary:'Obtener todos los productos'})
    getAllProducts(){
        return this.productServices.findAll();
    }

    @Post()
    @ApiBody({type:CreateProducts})
    @ApiOperation({summary:'Crear un producto'})
    create(@Body() dto:CreateProducts){
        return  this.productServices.create(dto)
    }
    
    @Get(':id')
    @ApiOperation({summary:'Obtener un producto por id'})
    findByOne(@Param('id',ParseIntPipe) id:number){
        return this.productServices.findByOne(id)
    }

    @Patch(':id')
    @ApiOperation({summary:'Actualizar un producto'})
    @ApiBody({type:updateProducts})
    update(@Body() dto:updateProducts,@Param('id',ParseIntPipe) id:number){
        return this.productServices.update(id,dto)
    }

    @Delete(':id')
    @ApiOperation({summary:'Eliminar un producto'})
    remove(@Param('id',ParseIntPipe) id:number){
        return this.productServices.remove(id)
    }

}

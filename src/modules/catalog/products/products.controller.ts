import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ProductsService } from './products.service';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CreateProductDto } from './dto/create-products.dto';
import { updateProducts } from './dto/update-products.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productServices: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los productos' })
  getAllProducts() {
    return this.productServices.findAll();
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Obtener todos los productos de una empresa' })
  getAllProductsByCompany(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.productServices.findAllByCompany(companyId);
  }

  @Post()
  @ApiBody({ type: CreateProductDto })
  @ApiOperation({
    summary: 'Crear un producto',
    description: `{
  "name": "Polo Nike",
  "slug": "polo-nike",
  "description": "Polo deportivo",
  "shortDescription": "Polo cómodo",
  "categoryId": 1,
  "companyId": 2,
  "variants": [
    {
      "name": "Rojo - M",
      "price": 50,
      "stock": 10,
      "attributes": {
        "color": "rojo",
        "size": "M"
      }
    },
    {
      "name": "Azul - L",
      "price": 55,
      "stock": 5,
      "attributes": {
        "color": "azul",
        "size": "L"
      }
    }
  ],
  "images": [
    {
      "url": "https://image1.jpg",
      "isMain": true
    },
    {
      "url": "https://image2.jpg"
    }
  ]
}`,
  })
  create(@Body() dto: CreateProductDto) {
    return this.productServices.create(dto);
  }

  @Post('upload')
  @ApiOperation({ summary: 'Subir una imagen de producto' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${unique}${extname(file.originalname).toLowerCase()}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  upload(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No se subió ningún archivo');
    }
    const protocol = req.protocol ?? 'http';
    const host = req.get('host');
    return {
      url: `${protocol}://${host}/uploads/${file.filename}`,
      filename: file.filename,
    };
  }

  @Get('category/:idCategory')
  @ApiOperation({ summary: 'Obtener todos los productos de una categoría' })
  findProductsByCategoryId(
    @Param('idCategory', ParseIntPipe) idCategory: number,
  ) {
    return this.productServices.findProductsByCategoryId(idCategory);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un producto por id' })
  findByOne(@Param('id', ParseIntPipe) id: number) {
    return this.productServices.findByOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un producto' })
  @ApiBody({ type: updateProducts })
  update(@Body() dto: updateProducts, @Param('id', ParseIntPipe) id: number) {
    return this.productServices.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un producto' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productServices.remove(id);
  }
}

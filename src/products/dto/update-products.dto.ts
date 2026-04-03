import { CreateProductDto } from './create-products.dto';
import { PartialType } from '@nestjs/swagger';

export class updateProducts extends PartialType(CreateProductDto) {}

import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateVariantDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsNumber()
  price: number;

  @IsNumber()
  stock: number;

  @IsOptional()
  attributes?: Record<string, any>;
}

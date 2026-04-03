import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Electronics',
    description: 'The name of the category',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'electronics',
    description: 'The slug of the category',
  })
  @IsString()
  slug: string;

  @ApiProperty({
    example: 1,
    description: 'The parent ID of the category',
  })
  @IsOptional()
  @IsNumber()
  parentId?: number;
}

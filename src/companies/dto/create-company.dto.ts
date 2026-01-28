import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({
    example: 'Yah Solutions',
    description: 'Nombre comercial de la empresa',
  })
  @IsString()
  @Length(2, 150)
  name: string;

  @ApiProperty({
    example: 'Yah Solutions SAC',
    required: false,
  })
  @IsOptional()
  @IsString()
  legalName?: string;

  @ApiProperty({
    example: '20601234567',
    required: false,
  })
  @IsOptional()
  @IsString()
  documentNumber?: string;
}

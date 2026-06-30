import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateTableDto {
  @IsString()
  number: string;

  @IsString()
  state: string;

  @IsOptional()
  @IsNumber()
  capacity: number;

  @IsBoolean()
  isActive: boolean;

  @IsNumber()
  companyId: number;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class BlockIpDto {
  @ApiProperty({ example: '203.0.113.50', description: 'Dirección IP a bloquear' })
  @IsString()
  @MinLength(3)
  ip: string;
}

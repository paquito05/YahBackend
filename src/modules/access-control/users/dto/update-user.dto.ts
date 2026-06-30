import { PartialType } from '@nestjs/mapped-types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    example: 'user@mail.com',
    description: 'Nuevo correo del usuario',
  })
  email?: string;

  @ApiPropertyOptional({
    example: 'NewPassword123',
    description: 'Nueva contraseña del usuario',
    minLength: 6,
  })
  password?: string;

  @ApiPropertyOptional({
    example: 'Carlos',
    description: 'Nombre actualizado',
  })
  firstName?: string;

  @ApiPropertyOptional({
    example: 'Gómez',
    description: 'Apellido actualizado',
  })
  lastName?: string;

  @ApiPropertyOptional({
    example: '+51911112222',
    description: 'Teléfono actualizado',
  })
  phone?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Estado activo o inactivo',
  })
  isActive?: boolean;
}

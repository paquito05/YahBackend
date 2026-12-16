import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class BackupAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request?.user;

    if (!user) {
      throw new ForbiddenException('Acceso denegado');
    }

    const permissions: unknown[] = Array.isArray(user.permissions)
      ? user.permissions
      : [];
    const roles: unknown[] = Array.isArray(user.roles) ? user.roles : [];

    const hasAdminPermission =
      permissions.includes('*') ||
      permissions.includes('system.admin') ||
      permissions.includes('system.impersonate');

    const hasAdminRole = roles.some((role) =>
      String(role).toLowerCase().includes('admin'),
    );

    if (!hasAdminPermission && !hasAdminRole) {
      throw new ForbiddenException(
        'Se requieren permisos de administrador para gestionar copias de seguridad',
      );
    }

    return true;
  }
}

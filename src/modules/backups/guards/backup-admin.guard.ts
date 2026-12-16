import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { WorkspaceUser } from '../../access-control/auth/authorization.service';

@Injectable()
export class BackupAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: WorkspaceUser | undefined = request.user;
    if (!user?.isSuperAdmin) {
      throw new ForbiddenException(
        'Se requieren permisos de administrador para gestionar copias de seguridad',
      );
    }

    return true;
  }
}

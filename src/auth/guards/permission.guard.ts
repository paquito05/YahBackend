import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/permission.decorator';
import { AuthorizationService } from '../authorization.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private authorization: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.get<{
      resource: string;
      action: string;
    }>(PERMISSION_KEY, context.getHandler());

    if (!permission) return true;

    const request = context.switchToHttp().getRequest();
    const userId = request.user.sub;

    return this.authorization.hasPermission(
      userId,
      permission.resource,
      permission.action,
    );
  }
}

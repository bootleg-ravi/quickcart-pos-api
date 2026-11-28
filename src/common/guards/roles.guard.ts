import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY, ROLES_KEY } from '../decorators/auth.decorators';
import { AuthUser, Role } from '../roles';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;

    const allowed = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, targets);
    if (!allowed || allowed.length === 0) return true;

    const user: AuthUser | undefined = context.switchToHttp().getRequest().user;
    if (user && allowed.includes(user.role)) return true;

    throw new ForbiddenException({
      message: 'You do not have permission to perform this action.',
      errors: [`Role ${user?.role ?? 'unknown'} cannot access this resource.`],
    });
  }
}

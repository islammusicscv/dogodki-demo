import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '../users/user.entity';
import type { AuthUser } from './jwt.strategy';
import { ROLES_KEY } from './roles.decorator';

// Lets the request through only if the user's role (from the VERIFIED token,
// put on req.user by JwtAuthGuard) is one of the roles in @Roles(); otherwise 403.
// Always after JwtAuthGuard: no token must be 401, not 403.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    // @Roles on the method wins over @Roles on the controller
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!roles) return true; // no @Roles: any logged-in user
    const user: AuthUser | undefined = ctx.switchToHttp().getRequest().user;
    return !!user && roles.includes(user.role); // false → 403 Forbidden
  }
}

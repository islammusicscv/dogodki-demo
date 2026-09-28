import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthUser } from './jwt.strategy';

// The user the JwtStrategy put on the request:  @CurrentUser() user: AuthUser
// Works only behind JwtAuthGuard (otherwise there is no user).
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthUser => ctx.switchToHttp().getRequest().user,
);

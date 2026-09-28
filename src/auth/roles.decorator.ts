import { SetMetadata } from '@nestjs/common';
import type { Role } from '../users/user.entity';

export const ROLES_KEY = 'roles';

// Which roles may call a handler (or every handler of a controller).
// Only a label: RolesGuard reads it and decides.
//   @UseGuards(JwtAuthGuard, RolesGuard)  @Roles('organizer', 'admin')
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

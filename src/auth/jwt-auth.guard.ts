import { AuthGuard } from '@nestjs/passport';

// Requires a valid, unexpired access token; otherwise 401.
// A const, not `class JwtAuthGuard extends AuthGuard('jwt') {}`:
// an empty subclass fails to start under Nest 12.
export const JwtAuthGuard = AuthGuard('jwt');

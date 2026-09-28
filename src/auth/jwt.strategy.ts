import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Role } from '../users/user.entity';
import { config } from '../config';

// What we put into the token (and get back after verification).
export type JwtPayload = { sub: number; email: string; role: Role };
// What handlers get as the current user.
export type AuthUser = { id: number; email: string; role: Role };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // Where the token is: header "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // An expired token is rejected (401)
      ignoreExpiration: false,
      // The same secret that signed it (AuthModule)
      secretOrKey: config.jwtSecret,
    });
  }

  // Called only for a token with a valid signature that has not expired.
  // Whatever it returns becomes req.user.
  validate(payload: JwtPayload): AuthUser {
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}

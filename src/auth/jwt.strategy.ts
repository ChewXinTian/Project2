// Imports the @Injectable decorator from NestJS
import { Injectable } from '@nestjs/common';
// Imports PassportStrategy helper to wrap Passport strategies as NestJS providers
import { PassportStrategy } from '@nestjs/passport';
// Imports token extraction helpers and the JWT strategy class from passport-jwt
import { ExtractJwt, Strategy } from 'passport-jwt';

// Defines the expected structure of data decoded from a JWT
export interface JwtPayload {
  // Subject claim storing the user's numeric ID
  sub: number;
  // User's email address embedded in the token payload
  email: string;
// Closes the JwtPayload interface
}

// Marks JwtStrategy as injectable so NestJS/Passport can instantiate it
@Injectable()
// Extends Passport's JWT strategy using the default 'jwt' strategy name
export class JwtStrategy extends PassportStrategy(Strategy) {
  // Configures how incoming JWTs are extracted and verified
  constructor() {
    // Calls the parent Strategy constructor with JWT verification options
    super({
      // Reads the token from the "Authorization: Bearer <token>" request header
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Rejects expired tokens instead of allowing them through
      ignoreExpiration: false,
      // Uses JWT_SECRET from the environment, falling back to a dev default secret
      secretOrKey: process.env.JWT_SECRET || 'dev-secret-change-in-prod',
    // Closes the options object passed to super()
    });
  // Closes the constructor
  }

  // Runs automatically after Passport verifies a valid JWT signature and expiration
  async validate(payload: JwtPayload) {
    // Returned object becomes req.user on routes guarded by JwtAuthGuard
    return { userId: payload.sub, email: payload.email };
  // Closes validate
  }
// Closes the JwtStrategy class
}
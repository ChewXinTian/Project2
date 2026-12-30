// Imports the @Injectable decorator from NestJS
import { Injectable } from '@nestjs/common';
// Imports AuthGuard factory from @nestjs/passport to protect routes with a Passport strategy
import { AuthGuard } from '@nestjs/passport';

// Marks JwtAuthGuard as an injectable NestJS guard
@Injectable()
// Exports JwtAuthGuard extending the Passport guard configured for the 'jwt' strategy
export class JwtAuthGuard extends AuthGuard('jwt') {}
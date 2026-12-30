// Imports the @Module decorator from NestJS to define a module
import { Module } from '@nestjs/common';
// Imports JwtModule from @nestjs/jwt for signing and verifying JSON Web Tokens
import { JwtModule } from '@nestjs/jwt';
// Imports PassportModule to enable Passport authentication strategies in NestJS
import { PassportModule } from '@nestjs/passport';
// Imports UsersModule so AuthService can inject UsersService (using .js for ESM)
import { UsersModule } from '../users/users.module.js';
// Imports AuthController to expose /auth endpoints (using .js for ESM)
import { AuthController } from './auth.controller.js';
// Imports AuthService to handle register and login logic (using .js for ESM)
import { AuthService } from './auth.service.js';
// Imports JwtStrategy to validate Bearer tokens on protected routes (using .js for ESM)
import { JwtStrategy } from './jwt.strategy.js';

// Marks AuthModule as a NestJS module and configures its metadata
@Module({
  // Registers external and feature modules needed inside AuthModule
  imports: [
    // Gives AuthModule access to exported providers from UsersModule (UsersService)
    UsersModule,
    // Registers Passport support for strategies like JwtStrategy
    PassportModule,
    // Configures JwtModule synchronously with secret key and default token expiration
    JwtModule.register({
      // Uses JWT_SECRET from environment variables, with a fallback for local development
      secret: process.env.JWT_SECRET || 'dev-secret-change-in-prod',
      // Sets issued tokens to expire after 1 hour
      signOptions: { expiresIn: '1h' },
    // Closes the JwtModule.register() options object
    }),
  // Closes the imports array
  ],
  // Registers AuthController so NestJS maps its routes
  controllers: [AuthController],
  // Registers AuthService and JwtStrategy as providers available in this module
  providers: [AuthService, JwtStrategy],
// Closes the @Module() decorator configuration object
})
// Exports AuthModule so AppModule can import it into the application
export class AuthModule {}
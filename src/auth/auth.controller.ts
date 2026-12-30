// Imports NestJS decorators and utilities for routing, HTTP status codes, request access, and guards
import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
// Imports AuthService to handle registration and login logic (using .js for ESM)
import { AuthService } from './auth.service.js';
// Imports JwtAuthGuard to protect endpoints with JWT authentication (using .js for ESM)
import { JwtAuthGuard } from './jwt-auth.guard.js';
// Imports validation decorators from class-validator for DTO property checks
import { IsEmail, IsString, MinLength } from 'class-validator';

// Defines a simple DTO shape for incoming email and password request bodies
class AuthCredentialsDto {
// Validates that the email property is a properly formatted email address
   @IsEmail() 
  // User's email address
  email: string;
  // User's plain-text password

  // Validates that the password property is a string
  @IsString()
  // Validates that the password is at least 8 characters long
  @MinLength(8)
  password: string;
// Closes AuthCredentialsDto
}

// Sets the base route prefix for all endpoints in this controller to '/auth'
@Controller('auth')
// Exports AuthController to expose authentication HTTP endpoints
export class AuthController {
  // Injects AuthService into the controller via constructor injection
  constructor(private readonly authService: AuthService) {}

  // Handles HTTP POST requests to '/auth/register' (defaults to status 201 Created)
  @Post('register')
  // Extracts the JSON body as AuthCredentialsDto and delegates registration to AuthService
  register(@Body() body: AuthCredentialsDto) {
    // Calls AuthService.register and returns its signed access_token response
    return this.authService.register(body.email, body.password);
  // Closes register
  }

  // Overrides default POST status 201 so login returns HTTP 200 OK
  @HttpCode(200)
  // Handles HTTP POST requests to '/auth/login'
  @Post('login')
  // Extracts the JSON body as AuthCredentialsDto and authenticates the user
  login(@Body() body: AuthCredentialsDto) {
    // Calls AuthService.login and returns its signed access_token response
    return this.authService.login(body.email, body.password);
  // Closes login
  }

  // Protects '/auth/logout' so only requests with a valid Bearer JWT can call it
  @UseGuards(JwtAuthGuard)
  // Overrides default POST status 201 so logout returns HTTP 200 OK
  @HttpCode(200)
  // Handles HTTP POST requests to '/auth/logout'
  @Post('logout')
  // Accesses the request object containing the authenticated user attached by JwtStrategy.validate
  logout(@Req() req: { user: { userId: number } }) {
    // With stateless JWTs, the client must discard the access_token.
    // If you add refresh tokens stored in DB/Redis, delete/revoke them for req.user.userId here.
    return { message: 'Logged out', userId: req.user.userId };
  // Closes logout
  }

  // Protects '/auth/me' so only requests with a valid Bearer JWT can access it
  @UseGuards(JwtAuthGuard)
  // Handles HTTP GET requests to '/auth/me'
  @Get('me')
  // Reads the authenticated user info ({ userId, email }) attached to req.user
  me(@Req() req: { user: { userId: number; email: string } }) {
    // Returns the current authenticated user's payload data
    return req.user;
  // Closes me
  }
// Closes the AuthController class
}


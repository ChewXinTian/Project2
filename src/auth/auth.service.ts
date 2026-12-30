// Imports @Injectable to register the service and UnauthorizedException for failed login checks
import { Injectable, UnauthorizedException } from '@nestjs/common';
// Imports JwtService from @nestjs/jwt to sign JSON Web Tokens
import { JwtService } from '@nestjs/jwt';
// Imports bcrypt as a namespace to compare plain passwords against stored hashes
import * as bcrypt from 'bcrypt';
// Imports UsersService to look up and create user records (using .js for ESM)
import { UsersService } from '../users/users.service.js';

// Marks AuthService as an injectable NestJS provider
@Injectable()
// Exports AuthService to handle registration, login, and JWT generation
export class AuthService {
  // Injects UsersService and JwtService via constructor dependency injection
  constructor(
    // Private read-only reference to UsersService for user management
    private readonly usersService: UsersService,
    // Private read-only reference to JwtService for token signing
    private readonly jwtService: JwtService,
  // Closes the constructor
  ) {}

  // Registers a new user and immediately returns a signed JWT for them
  async register(email: string, password: string) {
    // Creates the user in UsersService (throws if email already exists)
    const user = await this.usersService.create(email, password);
    // Signs and returns an access token using the new user's ID and email
    return this.signToken(user.id, user.email);
  // Closes register
  }

  // Authenticates an existing user and returns a signed JWT if credentials match
  async login(email: string, password: string) {
    // Finds the user record (including passwordHash) by email
    const user = await this.usersService.findByEmail(email);
    // Rejects login with a generic 401 message if no user is found
    if (!user) {
      // Throws HTTP 401 Unauthorized without revealing whether the email exists
      throw new UnauthorizedException('Invalid email or password');
    // Closes the missing-user check
    }

    // Compares the submitted plain-text password against the stored bcrypt hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    // Rejects login with a 401 error if the password does not match
    if (!isPasswordValid) {
      // Throws HTTP 401 Unauthorized on wrong password
      throw new UnauthorizedException('Invalid email or password');
    // Closes the password check
    }

    // Signs and returns a JWT containing the authenticated user's ID and email
    return this.signToken(user.id, user.email);
  // Closes login
  }

  // Helper method that builds the JWT payload and signs the access token
  private signToken(userId: number, email: string) {
    // Sets `sub` (subject) to userId and includes email in the token claims
    const payload = { sub: userId, email };
    // Returns the signed token wrapped in an object
    return {
      // Generates the encoded JWT string using JwtService
      access_token: this.jwtService.sign(payload),
    // Closes the returned object
    };
  // Closes signToken
  }
// Closes the AuthService class
}
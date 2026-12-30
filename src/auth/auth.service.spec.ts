// Imports UnauthorizedException from NestJS to assert invalid-credential rejections
import { UnauthorizedException } from '@nestjs/common';
// Imports JwtService from @nestjs/jwt so its token can be registered in the test module
import { JwtService } from '@nestjs/jwt';
// Imports NestJS Test helper to compile an isolated testing module
import { Test } from '@nestjs/testing';
// Imports bcrypt as a namespace to generate password hashes for login test cases
import * as bcrypt from 'bcrypt';
// Imports Vitest test suite, hook, assertion, and mocking utilities
import { beforeEach, describe, expect, it, vi } from 'vitest';
// Imports UsersService token for dependency injection override in tests (using .js for ESM)
import { UsersService } from '../users/users.service.js';
// Imports AuthService under test (using .js for ESM)
import { AuthService } from './auth.service.js';

// Groups unit tests for AuthService under a test suite
describe('AuthService', () => {
  // Holds the resolved AuthService instance from the testing module
  let authService: AuthService;
  // Holds typed mock functions for the UsersService methods AuthService calls
  let usersServiceMock: {
    // Mock for UsersService.create
    create: ReturnType<typeof vi.fn>;
    // Mock for UsersService.findByEmail
    findByEmail: ReturnType<typeof vi.fn>;
  // Closes usersServiceMock type definition
  };
  // Holds typed mock functions for the JwtService methods AuthService calls
  let jwtServiceMock: {
    // Mock for JwtService.sign
    sign: ReturnType<typeof vi.fn>;
  // Closes jwtServiceMock type definition
  };

  // Sets up fresh mocks and a compiled Nest testing module before each test
  beforeEach(async () => {
    // Initializes mock functions for UsersService
    usersServiceMock = {
      // Mocked create method
      create: vi.fn(),
      // Mocked findByEmail method
      findByEmail: vi.fn(),
    // Closes usersServiceMock initialization
    };
    // Initializes mock functions for JwtService and sets a default return token
    jwtServiceMock = {
      // Always returns 'mocked.jwt.token' unless overridden in a test
      sign: vi.fn().mockReturnValue('mocked.jwt.token'),
    // Closes jwtServiceMock initialization
    };

    // Builds and compiles a Nest testing module with mocked dependencies
    const moduleRef = await Test.createTestingModule({
      // Registers AuthService alongside mock providers for its dependencies
      providers: [
        // Real AuthService instance under test
        AuthService,
        // Replaces UsersService with usersServiceMock
        { provide: UsersService, useValue: usersServiceMock },
        // Replaces JwtService with jwtServiceMock
        { provide: JwtService, useValue: jwtServiceMock },
      // Closes providers array
      ],
    // Compiles the testing module
    }).compile();

    // Retrieves the AuthService instance from the compiled test module
    authService = moduleRef.get(AuthService);
  // Closes beforeEach
  });

  // Tests that register() creates a user, signs a JWT payload, and returns access_token
  it('registers a user and returns an access_token', async () => {
    // Configures mocked UsersService.create to resolve with a created user object
    usersServiceMock.create.mockResolvedValue({
      // Simulated user ID
      id: 1,
      // Registered email
      email: 'alice@example.com',
    // Closes mockResolvedValue object
    });

    // Calls AuthService.register with test credentials
    const result = await authService.register('alice@example.com', 'Secret123!');

    // Verifies UsersService.create was called with the expected arguments
    expect(usersServiceMock.create).toHaveBeenCalledWith(
      // Expected email argument
      'alice@example.com',
      // Expected password argument
      'Secret123!',
    // Closes toHaveBeenCalledWith
    );
    // Verifies JwtService.sign received the expected JWT payload claims
    expect(jwtServiceMock.sign).toHaveBeenCalledWith({
      // Subject claim matching user ID
      sub: 1,
      // Email claim
      email: 'alice@example.com',
    // Closes toHaveBeenCalledWith payload
    });
    // Verifies register() returns the signed token object
    expect(result).toEqual({ access_token: 'mocked.jwt.token' });
  // Closes first test case
  });

  // Tests that login() succeeds and returns an access_token when credentials match
  it('logs in when email and password are valid', async () => {
    // Creates a valid bcrypt hash for 'Secret123!'
    const passwordHash = await bcrypt.hash('Secret123!', 10);
    // Configures findByEmail to return a matching user record with passwordHash
    usersServiceMock.findByEmail.mockResolvedValue({
      // User ID
      id: 1,
      // User email
      email: 'alice@example.com',
      // Hashed password
      passwordHash,
    // Closes mockResolvedValue object
    });

    // Attempts login with valid email and matching password
    const result = await authService.login('alice@example.com', 'Secret123!');

    // Verifies login() returns the expected token response
    expect(result).toEqual({ access_token: 'mocked.jwt.token' });
  // Closes second test case
  });

  // Tests that login() rejects with UnauthorizedException when the password does not match
  it('throws UnauthorizedException when password is wrong', async () => {
    // Generates a hash for the real password 'Secret123!'
    const passwordHash = await bcrypt.hash('Secret123!', 10);
    // Configures findByEmail to return the user record
    usersServiceMock.findByEmail.mockResolvedValue({
      // User ID
      id: 1,
      // User email
      email: 'alice@example.com',
      // Stored hash for 'Secret123!'
      passwordHash,
    // Closes mockResolvedValue object
    });

    // Expects login() to reject with UnauthorizedException when given a wrong password
    await expect(
      // Login attempt with incorrect password
      authService.login('alice@example.com', 'WrongPassword!'),
    // Asserts UnauthorizedException is thrown
    ).rejects.toThrow(UnauthorizedException);
  // Closes third test case
  });

  // Tests that login() rejects with UnauthorizedException when no user matches the email
  it('throws UnauthorizedException when user does not exist', async () => {
    // Configures findByEmail to return undefined (user not found)
    usersServiceMock.findByEmail.mockResolvedValue(undefined);

    // Expects login() to reject with UnauthorizedException for an unknown email
    await expect(
      // Login attempt for a non-existent user
      authService.login('missing@example.com', 'Secret123!'),
    // Asserts UnauthorizedException is thrown
    ).rejects.toThrow(UnauthorizedException);
  // Closes fourth test case
  });
// Closes the describe block
});
// Imports ConflictException from NestJS to check for duplicate-email errors
import { ConflictException } from '@nestjs/common';
// Imports test setup, suite, assertion, and test case helpers from Vitest
import { beforeEach, describe, expect, it } from 'vitest';
// Imports UsersService under test (using .js for ESM)
import { UsersService } from './users.service.js';

// Groups unit tests for UsersService under a test suite
describe('UsersService', () => {
  // Holds the UsersService instance tested in each test case
  let service: UsersService;

  // Runs before each test to start with a fresh in-memory user store
  beforeEach(() => {
    // Instantiates a clean UsersService
    service = new UsersService();
  // Closes beforeEach
  });

  // Tests that creating a user hashes the password and omits passwordHash from the returned object
  it('creates a user with a hashed password and omits passwordHash', async () => {
    // Registers a test user and captures the returned safe user object
    const user = await service.create('alice@example.com', 'Secret123!');

    // Verifies id and email match the created user
    expect(user).toMatchObject({
      // Expected ID for the first created user
      id: 1,
      // Expected email address
      email: 'alice@example.com',
    // Closes toMatchObject
    });
    // Verifies passwordHash is not exposed on the returned user object
    expect('passwordHash' in user).toBe(false);

    // Stored record still has passwordHash and should not equal the plain password
    const stored = await service.findByEmail('ALICE@example.com');
    // Checks whether a stored user record was found
    if (stored) {
      // Verifies passwordHash is present
      expect(stored.passwordHash).toBeDefined();
      // Verifies the password was hashed rather than stored as plain text
      expect(stored.passwordHash).not.toBe('Secret123!');
    // Runs if findByEmail returned undefined unexpectedly
    } else {
      // Fails the test with a clear error message
      throw new Error('Expected stored user to be defined');
    // Closes if...else for stored user
    }
  // Closes first test case
  });

  // Tests that registering a duplicate email throws ConflictException
  it('throws ConflictException when registering a duplicate email', async () => {
    // Creates the initial user
    await service.create('alice@example.com', 'Secret123!');

    // Tracks whether a ConflictException was caught
    let threwConflict = false;
    // Attempts duplicate registration and catches any thrown error
    try {
      // Calls create() again with the same email
      await service.create('alice@example.com', 'AnotherPass123!');
    // Handles errors thrown inside the try block
    } catch (error) {
      // Checks if the caught error is an instance of ConflictException
      if (error instanceof ConflictException) {
        // Marks that the expected conflict error occurred
        threwConflict = true;
      // Runs if a different error type was thrown
      } else {
        // Re-throws unexpected errors so the test fails
        throw error;
      // Closes if...else for caught error type
      }
    // Closes try...catch
    }

    // Checks whether the conflict error was caught
    if (threwConflict) {
      // Asserts that threwConflict is true
      expect(threwConflict).toBe(true);
    // Runs if no ConflictException was thrown
    } else {
      // Fails the test when the expected exception did not happen
      throw new Error('Expected ConflictException to be thrown');
    // Closes if...else for threwConflict
    }
  // Closes second test case
  });

  // Tests looking up an existing user ID and a missing user ID
  it('finds a user by id without passwordHash', async () => {
    // Creates a user and captures the returned object
    const created = await service.create('bob@example.com', 'Secret123!');
    // Looks up the existing user by ID
    const found = await service.findById(created.id);
    // Looks up a non-existent user ID
    const missing = await service.findById(999);

    // Checks if the existing user was found
    if (found) {
      // Verifies id and email without passwordHash
      expect(found).toEqual({ id: created.id, email: 'bob@example.com' });
    // Runs if findById returned undefined for the existing user
    } else {
      // Fails the test with an explanatory error
      throw new Error('Expected user to be found by id');
    // Closes if...else for found user
    }

    // Checks if the missing user lookup returned undefined
    if (missing === undefined) {
      // Asserts that missing is undefined
      expect(missing).toBeUndefined();
    // Runs if a value was unexpectedly returned for ID 999
    } else {
      // Fails the test with an explanatory error
      throw new Error('Expected missing user id to return undefined');
    // Closes if...else for missing user
    }
  // Closes third test case
  });
// Closes describe block
});
// Imports built-in HTTP exceptions and the @Injectable decorator from NestJS
import { ConflictException, Injectable } from '@nestjs/common';
// Imports the bcrypt library as a namespace object for password hashing
import * as bcrypt from 'bcrypt';

// Defines the shape of a stored user record in memory
export interface UserRecord {
  // Unique numeric identifier for the user
  id: number;
  // User's email address
  email: string;
  // Salted and hashed password (never stored in plain text)
  passwordHash: string;
}

// Marks UsersService as a provider that NestJS can inject into other services/controllers
@Injectable()
// Exports the UsersService class to manage user lookup and creation
export class UsersService {
  // Private read-only in-memory array holding registered users
  private readonly users: UserRecord[] = [];
  // Tracks the next numeric ID to assign when a new user is created
  private nextId = 1;

  // Asynchronously finds a user record by email (case-insensitive)
  async findByEmail(email: string): Promise<UserRecord | undefined> {
    // Searches the users array for a matching lowercase email
    return this.users.find(
      // Compares each stored user's email against the given email in lowercase
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    // Closes the .find() callback
    );
  // Closes findByEmail
  }

  // Asynchronously finds a user by ID and returns it without the password hash
  async findById(id: number): Promise<Omit<UserRecord, 'passwordHash'> | undefined> {
    // Looks up the user matching the given numeric ID
    const user = this.users.find((u) => u.id === id);
    // Returns undefined early if no user with that ID exists
    if (!user) return undefined;
    // Destructures out passwordHash so the remaining fields form safeUser
    const { passwordHash, ...safeUser } = user;
    // Returns user data without exposing passwordHash
    return safeUser;
  // Closes findById
  }

  // Asynchronously registers a new user with a hashed password
  async create(email: string, plainPassword: string): Promise<Omit<UserRecord, 'passwordHash'>> {
    // Checks if an account with this email already exists
    const existing = await this.findByEmail(email);
    // Throws a 409 Conflict error if the email is already taken
    if (existing) {
      // Rejects duplicate registration attempts
      throw new ConflictException('Email is already registered');
    // Closes the duplicate check block
    }

    // Hashes the plain-text password using bcrypt with a salt round cost of 10
    const passwordHash = await bcrypt.hash(plainPassword, 10);
    // Builds the new user record and increments nextId for the following user
    const user: UserRecord = {
      // Assigns current nextId and increments it
      id: this.nextId++,
      // Stores the provided email
      email,
      // Stores the generated bcrypt hash
      passwordHash,
    // Closes the user object literal
    };
    // Adds the new user record to the in-memory users array
    this.users.push(user);

    // Removes passwordHash (assigned to `_`) and keeps safeUser fields
    const { passwordHash: _, ...safeUser } = user;
    // Returns the newly created user without its password hash
    return safeUser;
  // Closes create
  }
// Closes the UsersService class
}
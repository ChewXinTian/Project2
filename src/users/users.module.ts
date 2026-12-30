// Imports the @Module decorator from NestJS to define a module
import { Module } from '@nestjs/common';
// Imports UsersService from the local users.service module (using .js for ESM)
import { UsersService } from './users.service.js';

// Marks this class as a NestJS module and configures its metadata
@Module({
  // Registers UsersService as a provider available within this module
  providers: [UsersService],
  // Exports UsersService so other modules that import UsersModule can inject it
  exports: [UsersService],
// Closes the @Module() decorator configuration object
})
// Exports the UsersModule class so it can be imported into AppModule or AuthModule
export class UsersModule {}
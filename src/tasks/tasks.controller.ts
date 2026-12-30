// Imports NestJS decorators needed to define the controller, HTTP methods, and extract request data
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

//Imports JwtAuthGuard to protect endpoints with JWT authentication
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

// Protects every route in TasksController so only requests with a valid Bearer JWT can access them
@UseGuards(JwtAuthGuard)

// Declares this class as a controller handling all routes starting with '/tasks'
@Controller('tasks')
// Exports the TasksController class so NestJS can register it inside TasksModule
export class TasksController {
  // Creates a private, read-only reference to an in-memory array that stores task titles
  private readonly tasks: string[] = [];

  // Handles HTTP GET requests to '/tasks'
  @Get()
  // Method that returns the full list of tasks as an array of strings
  findAll(): string[] {
    // Sends the entire tasks array back in the response
    return this.tasks;
  // Closes the findAll method
  }

  // Handles HTTP GET requests to '/tasks/:id' (e.g., '/tasks/0')
  @Get(':id')
  // Extracts the ':id' route parameter as a string and promises to return a string
  findOne(@Param('id') id: string): string {
    // Converts id to a number to look up the task, or returns 'Not found' if that index is undefined/null
    return this.tasks[Number(id)] ?? 'Not found';
  // Closes the findOne method
  }

  // Handles HTTP POST requests to '/tasks'
  @Post()
  // Extracts the 'title' property from the JSON request body and promises to return a string
  create(@Body('title') title: string): string {
    // Appends the new task title to the end of the tasks array
    this.tasks.push(title);
    // Sends the newly created task title back in the response
    return title;
  // Closes the create method
  }
// Closes the TasksController class
}
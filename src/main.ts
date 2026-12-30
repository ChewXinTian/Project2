// Imports ValidationPipe from NestJS 
import { ValidationPipe } from '@nestjs/common';
// Imports NestFactory to create and initialize the NestJS application 
import { NestFactory } from '@nestjs/core';
// Imports the root application module
import { AppModule } from './app.module.js';

// Defines the async startup function that configures and runs the server
async function bootstrap() {
  // Creates the NestJS application instance from AppModule
  const app = await NestFactory.create(AppModule);

  // Registers a global ValidationPipe across all incoming HTTP routes
  app.useGlobalPipes(
    // Instantiates ValidationPipe with strict payload sanitization and transformation options
    new ValidationPipe({
      whitelist: true, // Strips properties not defined on the DTO
      forbidNonWhitelisted: true, // Throws 400 if extra unknown fields are sent
      transform: true, // Transforms payloads to DTO class instances
    // Closes ValidationPipe options object
    }),
  // Closes useGlobalPipes call
  );

  // Starts listening on PORT from the environment or defaults to port 3000
  await app.listen(process.env.PORT ?? 3000);
// Closes the bootstrap function
}
// Executes the bootstrap function to start the application
await bootstrap();
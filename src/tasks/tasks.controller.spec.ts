// Imports test lifecycle and assertion helpers from Vitest
import { beforeEach, describe, expect, it } from 'vitest';
// Imports TasksController to be unit tested (using .js for ESM)
import { TasksController } from './tasks.controller.js';

// Groups unit tests for TasksController under a test suite
describe('TasksController', () => {
  // Declares a variable to hold the controller instance under test
  let controller: TasksController;

  // Runs before each individual test case to reset state
  beforeEach(() => {
    // Fresh controller instance before each test so the in-memory tasks array starts empty
    controller = new TasksController();
  // Closes the beforeEach block
  });

  // Defines a test case verifying that a new controller starts with no tasks
  it('returns an empty array initially', () => {
    // Asserts that findAll() returns an empty array
    expect(controller.findAll()).toEqual([]);
  // Closes the first test case
  });

  // Defines a test case verifying task creation and retrieval by index
  it('creates a task and retrieves it by index', () => {
    // Calls create() with a sample task title and stores the return value
    const created = controller.create('Set up JWT auth');

    // Asserts create() returns the created task title
    expect(created).toBe('Set up JWT auth');
    // Asserts findAll() now contains the newly created task
    expect(controller.findAll()).toEqual(['Set up JWT auth']);
    // Asserts findOne('0') returns the first task in the array
    expect(controller.findOne('0')).toBe('Set up JWT auth');
  // Closes the second test case
  });

  // Defines a test case verifying lookup behavior for a non-existent task ID
  it('returns "Not found" for a missing task id', () => {
    // Asserts findOne('99') returns 'Not found' when index 99 does not exist
    expect(controller.findOne('99')).toBe('Not found');
  // Closes the third test case
  });
// Closes the describe block
});
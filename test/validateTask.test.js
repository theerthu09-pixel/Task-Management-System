const test = require('node:test');
const assert = require('node:assert/strict');
const validateTaskBody = require('../middleware/validateTask');

function runValidation(body, options) {
  const req = { body };
  let response;
  let nextCalled = false;
  const res = {
    status(statusCode) {
      response = { statusCode };
      return this;
    },
    json(payload) {
      response.payload = payload;
      return this;
    },
  };

  validateTaskBody(options)(req, res, () => {
    nextCalled = true;
  });

  return { response, nextCalled };
}

test('create requires a non-empty title', () => {
  assert.deepEqual(runValidation({ title: '  ' }), {
    response: {
      statusCode: 400,
      payload: { message: 'Task title must be a non-empty string.' },
    },
    nextCalled: false,
  });
});

test('create accepts a valid task and optional null due date', () => {
  assert.deepEqual(runValidation({ title: 'Study', dueDate: null }), {
    response: undefined,
    nextCalled: true,
  });
});

test('partial update requires at least one supported field', () => {
  assert.deepEqual(runValidation({}, { partial: true }), {
    response: {
      statusCode: 400,
      payload: { message: 'Provide at least one task field.' },
    },
    nextCalled: false,
  });
});

test('rejects invalid enum values and malformed dates', () => {
  assert.equal(runValidation({ title: 'Study', status: 'Started' }).response.statusCode, 400);
  assert.equal(runValidation({ dueDate: 'not-a-date' }, { partial: true }).response.statusCode, 400);
});

const test = require('node:test');
const assert = require('node:assert');
const { notFound, errorHandler } = require('../middleware/errorMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const ApiError = require('../utils/ApiError');

const mockRes = () => {
  const res = { statusCode: null, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  return res;
};

test('notFound returns 404 JSON', () => {
  const res = mockRes();
  notFound({ method: 'GET', originalUrl: '/nope' }, res, () => {});
  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(res.body.success, false);
});

test('ApiError keeps its status code', () => {
  const res = mockRes();
  errorHandler(new ApiError(404, 'Task not found'), {}, res, () => {});
  assert.strictEqual(res.statusCode, 404);
  assert.strictEqual(res.body.message, 'Task not found');
});

test('Mongoose ValidationError becomes 400 with field messages', () => {
  const err = new Error('x');
  err.name = 'ValidationError';
  err.errors = { title: { path: 'title', kind: 'required', message: 'Title is required' } };
  const res = mockRes();
  errorHandler(err, {}, res, () => {});
  assert.strictEqual(res.statusCode, 400);
  assert.deepStrictEqual(res.body.errors, [{ field: 'title', message: 'Title is required' }]);
});

test('CastError becomes 400', () => {
  const err = new Error('cast');
  err.name = 'CastError';
  err.path = 'dueDate';
  const res = mockRes();
  errorHandler(err, {}, res, () => {});
  assert.strictEqual(res.statusCode, 400);
});

test('malformed JSON becomes 400', () => {
  const err = new SyntaxError('Unexpected token');
  err.type = 'entity.parse.failed';
  err.status = 400;
  const res = mockRes();
  errorHandler(err, {}, res, () => {});
  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(res.body.message, 'Invalid JSON in request body');
});

test('unknown errors become 500 and hide details in production', () => {
  const original = process.env.NODE_ENV;
  const originalConsoleError = console.error;
  console.error = () => {};
  process.env.NODE_ENV = 'production';
  const res = mockRes();
  errorHandler(new Error('secret db detail'), {}, res, () => {});
  process.env.NODE_ENV = original;
  console.error = originalConsoleError;
  assert.strictEqual(res.statusCode, 500);
  assert.strictEqual(res.body.message, 'Internal Server Error');
  assert.strictEqual(res.body.stack, undefined);
});

test('validateObjectId accepts valid and rejects invalid IDs', () => {
  let received = 'none';
  validateObjectId({}, {}, (e) => { received = e; }, '64b7f0f2a1b2c3d4e5f60718');
  assert.strictEqual(received, undefined);
  validateObjectId({}, {}, (e) => { received = e; }, '12345');
  assert.strictEqual(received.statusCode, 400);
});

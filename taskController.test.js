// Tests the REAL controller logic using a small in-memory fake of the Task model,
// so the tests run without a database connection.
const test = require('node:test');
const assert = require('node:assert');

// ---- In-memory fake of the Mongoose Task model ----
let store = [];
let counter = 0;
const newId = () => (++counter).toString(16).padStart(24, '0');

const fakeValidationError = (field, message) => {
  const err = new Error('Validation failed');
  err.name = 'ValidationError';
  err.errors = { [field]: { path: field, kind: 'required', message } };
  return err;
};

const matches = (task, filter) =>
  Object.entries(filter).every(([key, cond]) =>
    cond && cond.$regex ? new RegExp(cond.$regex, cond.$options).test(task[key]) : task[key] === cond
  );

const FakeTask = {
  async create(data) {
    if (!data.title || !String(data.title).trim()) throw fakeValidationError('title', 'Title is required');
    const now = new Date();
    const task = { _id: newId(), description: '', status: 'Pending', priority: 'Medium', dueDate: null, ...data, createdAt: now, updatedAt: now };
    store.push(task);
    return task;
  },
  find(filter) {
    const result = store.filter((t) => matches(t, filter));
    return { sort: async (sort) => {
      const [[key, dir]] = Object.entries(sort);
      return [...result].sort((a, b) => (a[key] > b[key] ? dir : -dir));
    } };
  },
  async findById(id) { return store.find((t) => t._id === id) || null; },
  async findByIdAndUpdate(id, updates) {
    const task = store.find((t) => t._id === id);
    if (!task) return null;
    Object.assign(task, updates, { updatedAt: new Date() });
    return task;
  },
  async findByIdAndDelete(id) {
    const i = store.findIndex((t) => t._id === id);
    return i === -1 ? null : store.splice(i, 1)[0];
  },
  async countDocuments(filter) { return store.filter((t) => matches(t, filter)).length; },
};

// Put the fake in require.cache BEFORE the controller is loaded
const modelPath = require.resolve('../models/taskModel');
require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: FakeTask };

const controller = require('../controllers/taskController');
const { errorHandler } = require('../middleware/errorMiddleware');

// ---- helpers: call a controller and capture the response ----
const call = async (handler, { params = {}, query = {}, body = {} } = {}) => {
  const res = { statusCode: 200, body: null };
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (d) => { res.body = d; return res; };
  let error = null;
  await handler({ params, query, body }, res, (e) => { error = e; });
  if (error) errorHandler(error, {}, res, () => {}); // same path as the real app
  return res;
};

test.beforeEach(() => { store = []; });

test('POST create: 201 with default status Pending and priority Medium', async () => {
  const res = await call(controller.createTask, { body: { title: 'Finish assignment' } });
  assert.strictEqual(res.statusCode, 201);
  assert.strictEqual(res.body.data.status, 'Pending');
  assert.strictEqual(res.body.data.priority, 'Medium');
});

test('POST create: 400 when title is missing', async () => {
  const res = await call(controller.createTask, { body: { description: 'no title' } });
  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(res.body.errors[0].field, 'title');
});

test('POST create ignores fields that are not allowed', async () => {
  const res = await call(controller.createTask, { body: { title: 'A', _id: 'hack', createdAt: '2000-01-01' } });
  assert.notStrictEqual(res.body.data._id, 'hack');
});

test('GET all: filter, search and count', async () => {
  await call(controller.createTask, { body: { title: 'Submit assignment', priority: 'High' } });
  await call(controller.createTask, { body: { title: 'Buy milk', status: 'Completed' } });

  assert.strictEqual((await call(controller.getTasks)).body.count, 2);
  assert.strictEqual((await call(controller.getTasks, { query: { status: 'Completed' } })).body.count, 1);
  assert.strictEqual((await call(controller.getTasks, { query: { priority: 'High' } })).body.count, 1);
  assert.strictEqual((await call(controller.getTasks, { query: { search: 'ASSIGN' } })).body.data[0].title, 'Submit assignment');
  assert.strictEqual((await call(controller.getTasks, { query: { status: 'Nope' } })).statusCode, 400);
});

test('GET one: 200 when found, 404 when missing', async () => {
  const created = (await call(controller.createTask, { body: { title: 'Task' } })).body.data;
  assert.strictEqual((await call(controller.getTaskById, { params: { id: created._id } })).statusCode, 200);
  const missing = await call(controller.getTaskById, { params: { id: 'f'.repeat(24) } });
  assert.strictEqual(missing.statusCode, 404);
});

test('PATCH: updates fields, 400 on empty body, 404 on missing task', async () => {
  const created = (await call(controller.createTask, { body: { title: 'Task' } })).body.data;
  const ok = await call(controller.updateTask, { params: { id: created._id }, body: { status: 'In Progress' } });
  assert.strictEqual(ok.statusCode, 200);
  assert.strictEqual(ok.body.data.status, 'In Progress');
  assert.strictEqual((await call(controller.updateTask, { params: { id: created._id }, body: {} })).statusCode, 400);
  assert.strictEqual((await call(controller.updateTask, { params: { id: 'a'.repeat(24) }, body: { title: 'x' } })).statusCode, 404);
});

test('DELETE: 200 then 404 for the same task', async () => {
  const created = (await call(controller.createTask, { body: { title: 'Task' } })).body.data;
  assert.strictEqual((await call(controller.deleteTask, { params: { id: created._id } })).statusCode, 200);
  assert.strictEqual((await call(controller.deleteTask, { params: { id: created._id } })).statusCode, 404);
});

test('GET stats: counts by status', async () => {
  await call(controller.createTask, { body: { title: 'a' } });
  await call(controller.createTask, { body: { title: 'b', status: 'In Progress' } });
  await call(controller.createTask, { body: { title: 'c', status: 'Completed' } });
  await call(controller.createTask, { body: { title: 'd', status: 'Completed' } });
  const res = await call(controller.getTaskStats);
  assert.deepStrictEqual(res.body.data, { total: 4, pending: 1, inProgress: 1, completed: 2 });
});

test('an unexpected database failure returns 500 instead of crashing', async () => {
  const original = FakeTask.countDocuments;
  const originalConsoleError = console.error;
  console.error = () => {};
  FakeTask.countDocuments = async () => { throw new Error('DB down'); };
  const res = await call(controller.getTaskStats);
  FakeTask.countDocuments = original;
  console.error = originalConsoleError;
  assert.strictEqual(res.statusCode, 500);
  assert.strictEqual(res.body.success, false);
});

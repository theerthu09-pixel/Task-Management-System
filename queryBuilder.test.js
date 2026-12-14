const test = require('node:test');
const assert = require('node:assert');
const { buildTaskQuery } = require('../utils/queryBuilder');

test('no query returns empty filter and latest sort', () => {
  const { filter, sort } = buildTaskQuery({});
  assert.deepStrictEqual(filter, {});
  assert.deepStrictEqual(sort, { createdAt: -1 });
});

test('status filter is normalised (case-insensitive, "in progress")', () => {
  assert.strictEqual(buildTaskQuery({ status: 'pending' }).filter.status, 'Pending');
  assert.strictEqual(buildTaskQuery({ status: 'in progress' }).filter.status, 'In Progress');
  assert.strictEqual(buildTaskQuery({ status: 'IN-PROGRESS' }).filter.status, 'In Progress');
});

test('priority filter works', () => {
  assert.strictEqual(buildTaskQuery({ priority: 'High' }).filter.priority, 'High');
});

test('invalid status / priority / sort throw a 400 error', () => {
  for (const q of [{ status: 'Done' }, { priority: 'Urgent' }, { sort: 'random' }]) {
    assert.throws(() => buildTaskQuery(q), (err) => err.statusCode === 400);
  }
});

test('repeated query params (arrays) are rejected', () => {
  assert.throws(() => buildTaskQuery({ status: ['Pending', 'Completed'] }), (err) => err.statusCode === 400);
});

test('search builds a case-insensitive escaped regex', () => {
  const { filter } = buildTaskQuery({ search: 'assign.ment' });
  assert.strictEqual(filter.title.$options, 'i');
  assert.strictEqual(filter.title.$regex, 'assign\\.ment');
});

test('sort options map correctly', () => {
  assert.deepStrictEqual(buildTaskQuery({ sort: 'latest' }).sort, { createdAt: -1 });
  assert.deepStrictEqual(buildTaskQuery({ sort: 'oldest' }).sort, { createdAt: 1 });
  assert.deepStrictEqual(buildTaskQuery({ sort: 'dueDate' }).sort, { dueDate: 1 });
  assert.deepStrictEqual(buildTaskQuery({ sort: 'duedatedesc' }).sort, { dueDate: -1 });
});

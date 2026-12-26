const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listOrders, findOrder } = require('../src');

test.beforeEach(resetTables);

test('findOrder returns null for a missing id', async () => {
    assert.strictEqual(await findOrder(999), null);
});

test('listOrders returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listOrders({}), []);
});

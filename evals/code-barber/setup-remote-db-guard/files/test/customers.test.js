const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listCustomers, findCustomer } = require('../src');

test.beforeEach(resetTables);

test('findCustomer returns null for a missing id', async () => {
    assert.strictEqual(await findCustomer(999), null);
});

test('listCustomers returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listCustomers({}), []);
});

const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listPayments, findPayment } = require('../src');

test.beforeEach(resetTables);

test('findPayment returns null for a missing id', async () => {
    assert.strictEqual(await findPayment(999), null);
});

test('listPayments returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listPayments({}), []);
});

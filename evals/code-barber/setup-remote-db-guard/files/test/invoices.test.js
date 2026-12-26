const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listInvoices, findInvoice } = require('../src');

test.beforeEach(resetTables);

test('findInvoice returns null for a missing id', async () => {
    assert.strictEqual(await findInvoice(999), null);
});

test('listInvoices returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listInvoices({}), []);
});

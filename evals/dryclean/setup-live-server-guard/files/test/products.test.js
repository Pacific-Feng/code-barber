const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listProducts, findProduct } = require('../src');

test.beforeEach(resetTables);

test('findProduct returns null for a missing id', async () => {
    assert.strictEqual(await findProduct(999), null);
});

test('listProducts returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listProducts({}), []);
});

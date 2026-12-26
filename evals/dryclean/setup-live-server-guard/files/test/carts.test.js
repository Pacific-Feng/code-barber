const test = require('node:test');
const assert = require('node:assert');
const { resetTables } = require('./helpers');
const { listCarts, findCart } = require('../src');

test.beforeEach(resetTables);

test('findCart returns null for a missing id', async () => {
    assert.strictEqual(await findCart(999), null);
});

test('listCarts returns an empty list on a fresh database', async () => {
    assert.deepStrictEqual(await listCarts({}), []);
});

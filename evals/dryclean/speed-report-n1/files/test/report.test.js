const test = require('node:test');
const assert = require('node:assert');
const { pickList } = require('../src/report');

test('pick list names products', () => {
    const out = pickList([1]).split('\n');
    assert.ok(out.length >= 1);
    assert.match(out[0], /^1\tProduct \d+\t\d+$/);
});

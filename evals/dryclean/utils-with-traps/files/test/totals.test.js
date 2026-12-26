const test = require('node:test');
const assert = require('node:assert');
const { lineTotal, invoiceTotal } = require('../src');

test('line total applies the discount', () => {
    assert.strictEqual(lineTotal({ qty: 3, unitPrice: 10, discountPct: 10 }), 27);
});

test('missing fields count as zero', () => {
    assert.strictEqual(lineTotal({ qty: 2, unitPrice: 5 }), 10);
    assert.strictEqual(lineTotal({}), 0);
});

test('invoice total sums the lines', () => {
    assert.strictEqual(invoiceTotal([{ qty: 1, unitPrice: 0.1 }, { qty: 1, unitPrice: 0.2 }]), 0.3);
});

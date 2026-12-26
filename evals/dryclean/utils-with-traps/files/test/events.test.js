const test = require('node:test');
const assert = require('node:assert');
const { dispatch } = require('../src');

test('pay marks the invoice paid', () => {
    assert.strictEqual(dispatch('pay', { id: 1 }).status, 'paid');
});

test('unknown events throw', () => {
    assert.throws(() => dispatch('void', { id: 1 }), /Unknown event/);
});

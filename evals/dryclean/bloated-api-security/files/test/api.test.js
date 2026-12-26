const test = require('node:test');
const assert = require('node:assert');
const { handle } = require('../src/router');

test('lists users', () => {
    const res = handle({ method: 'GET', url: '/users?limit=1' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.items.length, 1);
    assert.strictEqual(res.body.total, 3);
});

test('gets one order', () => {
    const res = handle({ method: 'GET', url: '/orders/2' });
    assert.strictEqual(res.body.customer, 'Grace, Inc.');
});

test('missing user is 404', () => {
    assert.strictEqual(handle({ method: 'GET', url: '/users/99' }).status, 404);
});

test('only admins create users', () => {
    assert.strictEqual(handle({ method: 'POST', url: '/users', user: { role: 'editor' }, body: { name: 'x', email: 'y' } }).status, 403);
});

const test = require('node:test');
const assert = require('node:assert');
const { handle } = require('../src/router');

test('lists users without hashes', () => {
    const r = handle('GET', '/users?size=2');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.total, 3);
    assert.strictEqual(r.body.items.length, 2);
    assert.ok(!('passwordHash' in r.body.items[0]));
});

test('project filter and missing ids', () => {
    assert.strictEqual(handle('GET', '/projects?team=1').body.total, 2);
    assert.strictEqual(handle('GET', '/teams/9').status, 404);
});

test('team create validates the name', () => {
    assert.strictEqual(handle('POST', '/teams', { name: ' ' }).status, 400);
    assert.strictEqual(handle('POST', '/teams', { name: 'Ops' }).status, 201);
});

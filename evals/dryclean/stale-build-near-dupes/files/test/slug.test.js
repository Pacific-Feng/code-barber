const test = require('node:test');
const assert = require('node:assert');
const { slugify, urlKey } = require('../dist');

test('slugify makes lowercase dashed slugs', () => {
    assert.strictEqual(slugify('Hello, World!'), 'hello-world');
    assert.strictEqual(slugify('  Release 2.1 -- notes '), 'release-2-1-notes');
});

test('urlKey for share paths', () => {
    assert.strictEqual(urlKey('snake_case Title'), 'snake_case-title');
});

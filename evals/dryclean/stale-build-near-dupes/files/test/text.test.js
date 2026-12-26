const test = require('node:test');
const assert = require('node:assert');
const { truncate, wordCount, percent } = require('../dist');

test('truncate adds an ellipsis', () => {
    assert.strictEqual(truncate('abcdef', 4), 'abc…');
    assert.strictEqual(truncate('abc', 10), 'abc');
});

test('wordCount ignores extra spaces', () => {
    assert.strictEqual(wordCount('a  b c '), 3);
});

test('percent is clamped to 0..100', () => {
    assert.strictEqual(percent(3, 2), 100);
    assert.strictEqual(percent(1, 3), 33);
    assert.strictEqual(percent(1, 0), 0);
});

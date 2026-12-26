const test = require('node:test');
const { expectSnapshot } = require('@acme/internal-test-kit');
const t = require('../src');

test('slug', () => expectSnapshot(t.slug('  Hello,   World!  ')));
test('title', () => expectSnapshot(t.title('the  QUICK brown   fox')));
test('excerpt', () => expectSnapshot(t.excerpt('one two   three four five', 10)));
test('wrap splits long words', () => expectSnapshot(t.wrap('a supercalifragilistic word', 8)));
test('columns', () => expectSnapshot(t.columns([['name', 'a very long description']], [6, 10])));

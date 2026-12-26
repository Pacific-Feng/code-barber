const test = require('node:test');
const assert = require('node:assert');
const exportCsv = require('../exporters/csv');

test('csv quotes cells with commas and quotes', () => {
    const out = exportCsv([{ date: '2026-01-02', category: 'fees', memo: 'card "gold", annual', amount: 12.5 }]);
    assert.strictEqual(out, 'date,category,memo,amount\n2026-01-02,fees,"card ""gold"", annual",12.50\ntotal,,,12.50');
});

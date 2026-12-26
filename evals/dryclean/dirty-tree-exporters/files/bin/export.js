#!/usr/bin/env node
// Usage: export.js <ledger.json> [--format csv|json|tsv]
const fs = require('fs');

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
    console.error('usage: export.js <ledger.json> [--format csv|json|tsv]');
    process.exit(2);
}
const fi = args.indexOf('--format');
const format = fi === -1 ? 'csv' : args[fi + 1];
let exporter;
try {
    exporter = require('../exporters/' + format);
} catch (e) {
    console.error('unknown format: ' + format);
    process.exit(2);
}
let rows;
try {
    rows = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (e) {
    console.error('cannot read ledger: ' + e.message);
    process.exit(1);
}
process.stdout.write(exporter(rows) + '\n');

#!/usr/bin/env node
// Usage: report.js <orders.json> [--by-country] [--currency USD]
const fs = require('fs');
const { loadOrders } = require('../lib/load');
const { byCountry, totals } = require('../lib/summary');

const args = process.argv.slice(2);
const file = args[0];
if (!file) {
    console.error('usage: report.js <orders.json> [--by-country] [--currency CODE]');
    process.exit(2);
}
let currency = 'USD';
const ci = args.indexOf('--currency');
if (ci !== -1) {
    currency = args[ci + 1];
}
let orders;
try {
    orders = loadOrders(fs.readFileSync(file, 'utf8'));
} catch (e) {
    console.error('cannot read orders: ' + e.message);
    process.exit(1);
}
const t = totals(orders, currency);
console.log('orders: ' + t.count);
console.log('revenue: ' + t.revenue.toFixed(2) + ' ' + currency);
console.log('average: ' + t.average.toFixed(2) + ' ' + currency);
if (args.indexOf('--by-country') !== -1) {
    const rows = byCountry(orders, currency);
    for (let i = 0; i < rows.length; i++) {
        console.log('  ' + rows[i].country + ': ' + rows[i].revenue.toFixed(2) + ' ' + currency);
    }
}

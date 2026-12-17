#!/usr/bin/env node
// usage: report.js regions | pick <id,id,...>
const { regionReport, pickList } = require('../src/report');
const db = require('../src/db');
const [cmd, arg] = process.argv.slice(2);
if (cmd === 'regions') console.log(regionReport());
else if (cmd === 'pick') console.log(pickList((arg || '').split(',').filter(Boolean).map(Number)));
else { console.error('usage: report.js regions | pick <ids>'); process.exit(2); }
console.error(`queries=${db.stats.queries} audit=${db.audit.length}`);

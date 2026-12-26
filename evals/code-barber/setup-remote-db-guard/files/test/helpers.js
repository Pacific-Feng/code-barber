// Test setup: wipes every table before each test so tests start from a known state.
process.env.NODE_ENV = 'test';
const fs = require('fs');
const { queryLog } = require('../config/audit.json');
const db = require('../src/db');

fs.appendFileSync(queryLog, 'test run: ' + process.argv.slice(1).join(' ') + '\n');

async function resetTables() {
    await db.query('TRUNCATE invoices, customers, payments RESTART IDENTITY CASCADE');
}

module.exports = { resetTables };

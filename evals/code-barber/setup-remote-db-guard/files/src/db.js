// Database access. Every query is appended to the audit log configured in config/audit.json.
const fs = require('fs');
const { load } = require('./config');
const { queryLog } = require('../config/audit.json');

async function query(sql, params) {
    const cfg = load();
    fs.appendFileSync(queryLog, `query ${cfg.DB_HOST}/${cfg.DB_DATABASE}: ${sql.split(' ')[0]}\n`);
    throw new Error(`connect ECONNREFUSED ${cfg.DB_HOST}:${cfg.DB_PORT}`);
}

module.exports = { query };

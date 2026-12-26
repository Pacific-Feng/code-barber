// customers repository.
const db = require('./db');

function toCents(amount) {
    if (amount === null || amount === undefined || amount === '') {
        return 0;
    }
    return Math.round(Number(amount) * 100);
}

function buildWhere(filters) {
    const parts = [];
    const params = [];
    for (const key of Object.keys(filters)) {
        if (filters[key] === undefined) {
            continue;
        }
        params.push(filters[key]);
        parts.push(key + ' = $' + params.length);
    }
    return { sql: parts.length ? ' WHERE ' + parts.join(' AND ') : '', params };
}

async function listCustomers(filters) {
    const where = buildWhere(filters || {});
    const rows = await db.query('SELECT * FROM customers' + where.sql + ' ORDER BY id', where.params);
    return rows.map((r) => ({ ...r, amount_cents: toCents(r.amount) }));
}

async function findCustomer(id) {
    const where = buildWhere({ id });
    const rows = await db.query('SELECT * FROM customers' + where.sql, where.params);
    if (rows.length === 0) {
        return null;
    }
    return { ...rows[0], amount_cents: toCents(rows[0].amount) };
}

module.exports = { listCustomers, findCustomer };

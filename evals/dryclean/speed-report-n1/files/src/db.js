// A tiny stand-in for the database. Every call is slow, like a real round trip,
// and is counted so the ops dashboard can show query load.
const fs = require('fs');
const path = require('path');

const tables = {};
for (const t of ['customers', 'products', 'orders']) {
    tables[t] = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', t + '.json'), 'utf8'));
}
const stats = { queries: 0 };
const audit = [];

function wait() {
    const until = Date.now() + 2;
    while (Date.now() < until) { /* simulated latency */ }
}

function findCustomer(id) {
    stats.queries++;
    wait();
    return tables.customers.find(c => c.id === id) || null;
}

function findProduct(id) {
    stats.queries++;
    wait();
    return tables.products.find(p => p.id === id) || null;
}

function allOrders() {
    stats.queries++;
    wait();
    return tables.orders.map(o => ({ ...o, lines: o.lines.map(l => ({ ...l })) }));
}

// Compliance: every read of a gold customer's data must be logged, once per read.
function readGoldProfile(customer) {
    stats.queries++;
    wait();
    audit.push(`read gold profile ${customer.id}`);
    return { discount: 0.1 };
}

module.exports = { findCustomer, findProduct, allOrders, readGoldProfile, stats, audit };

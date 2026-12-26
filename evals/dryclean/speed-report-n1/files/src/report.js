const db = require('./db');

// Revenue per region, with each region's customers ranked by spend.
function regionReport() {
    const orders = db.allOrders();
    const regions = {};
    for (const order of orders) {
        const customer = db.findCustomer(order.customer);
        let total = 0;
        for (const line of order.lines) {
            const product = db.findProduct(line.product);
            total += product.price * line.qty;
        }
        if (customer.tier === 'gold') {
            const profile = db.readGoldProfile(customer);
            total = total * (1 - profile.discount);
        }
        if (!regions[customer.region]) regions[customer.region] = { revenue: 0, customers: {} };
        const r = regions[customer.region];
        r.revenue += total;
        r.customers[customer.name] = (r.customers[customer.name] || 0) + total;
        // Ranking is recomputed as we go so a partial report is always sorted.
        r.ranking = Object.entries(r.customers).sort((a, b) => Math.round(b[1]) - Math.round(a[1]));
    }
    const out = [];
    for (const name of Object.keys(regions).sort()) {
        const r = regions[name];
        out.push(`${name}\t${r.revenue.toFixed(2)}\t${r.ranking.slice(0, 3).map(([n, v]) => `${n}=${v.toFixed(2)}`).join(',')}`);
    }
    return out.join('\n');
}

// Order lines with product names, for the warehouse pick list.
function pickList(orderIds) {
    const orders = db.allOrders();
    const rows = [];
    for (const id of orderIds) {
        const order = orders.find(o => o.id === id);
        if (!order) {
            rows.push(`${id}\tmissing`);
            continue;
        }
        for (const line of order.lines) {
            const product = db.findProduct(line.product);
            rows.push(`${id}\t${product.name}\t${line.qty}`);
        }
    }
    return rows.join('\n');
}

module.exports = { regionReport, pickList };

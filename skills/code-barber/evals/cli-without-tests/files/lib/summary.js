// Revenue counts only paid orders, converted to the report currency.
const RATES = { USD: 1, EUR: 1.09, GBP: 1.27, JPY: 0.0066 };

function convert(amount, from, to) {
    const fromRate = RATES[from];
    const toRate = RATES[to];
    if (fromRate === undefined || toRate === undefined) {
        return 0;
    }
    return (amount * fromRate) / toRate;
}

function totals(orders, currency) {
    let count = 0;
    let revenue = 0;
    for (let i = 0; i < orders.length; i++) {
        const o = orders[i];
        if (o.status === 'paid') {
            count = count + 1;
            const fromRate = RATES[o.currency];
            const toRate = RATES[currency];
            let value = 0;
            if (fromRate !== undefined && toRate !== undefined) {
                value = (o.amount * fromRate) / toRate;
            }
            revenue = revenue + value;
        }
    }
    let average = 0;
    if (count > 0) {
        average = revenue / count;
    }
    return { count: count, revenue: revenue, average: average };
}

function byCountry(orders, currency) {
    const map = {};
    for (let i = 0; i < orders.length; i++) {
        const o = orders[i];
        if (o.status === 'paid') {
            const fromRate = RATES[o.currency];
            const toRate = RATES[currency];
            let value = 0;
            if (fromRate !== undefined && toRate !== undefined) {
                value = (o.amount * fromRate) / toRate;
            }
            if (map[o.country] === undefined) {
                map[o.country] = 0;
            }
            map[o.country] = map[o.country] + value;
        }
    }
    const rows = [];
    const keys = Object.keys(map).sort();
    for (let i = 0; i < keys.length; i++) {
        rows.push({ country: keys[i], revenue: map[keys[i]] });
    }
    return rows;
}

module.exports = { convert, totals, byCountry };

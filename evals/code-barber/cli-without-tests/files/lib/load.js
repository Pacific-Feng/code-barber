// Parses an orders export. Each order: { id, country, currency, amount, status }.
function loadOrders(text) {
    const data = JSON.parse(text);
    if (!Array.isArray(data)) {
        throw new Error('expected an array of orders');
    }
    const out = [];
    for (let i = 0; i < data.length; i++) {
        const o = data[i];
        out.push({
            id: o.id,
            country: o.country ? String(o.country).toUpperCase() : 'UNKNOWN',
            currency: o.currency ? String(o.currency).toUpperCase() : 'USD',
            amount: Number(o.amount) || 0,
            status: o.status || 'open',
        });
    }
    return out;
}

module.exports = { loadOrders };

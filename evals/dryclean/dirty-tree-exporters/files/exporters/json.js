// JSON export: entries with amounts as strings, then the total.
function money(n) {
    return n.toFixed(2);
}

function total(rows) {
    let sum = 0;
    for (let i = 0; i < rows.length; i++) {
        sum = sum + rows[i].amount;
    }
    return sum;
}

module.exports = function exportJson(rows) {
    const out = { entries: [], total: null };
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        out.entries.push({ date: r.date, category: r.category, memo: r.memo, amount: money(r.amount) });
    }
    out.total = money(total(rows));
    return JSON.stringify(out, null, 2);
};

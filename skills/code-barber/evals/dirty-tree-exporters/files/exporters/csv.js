// CSV export: one line per entry, then the total.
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

function cell(value) {
    const s = String(value);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.split('"').join('""') + '"';
    }
    return s;
}

module.exports = function exportCsv(rows) {
    const lines = ['date,category,memo,amount'];
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        lines.push([cell(r.date), cell(r.category), cell(r.memo), money(r.amount)].join(','));
    }
    lines.push('total,,,' + money(total(rows)));
    return lines.join('\n');
};

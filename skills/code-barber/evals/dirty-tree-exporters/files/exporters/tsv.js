// TSV export for the accounting system: entries, a subtotal per category, then the total.
function money(n) {
    return n.toFixed(2);
}

function cell(value) {
    return String(value).split('\t').join(' ').split('\n').join(' ');
}

function subtotals(rows) {
    const map = {};
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (map[r.category] === undefined) {
            map[r.category] = 0;
        }
        map[r.category] = map[r.category] + r.amount;
    }
    return map;
}

function total(rows) {
    const map = subtotals(rows);
    let sum = 0;
    const keys = Object.keys(map).sort();
    for (let i = 0; i < keys.length; i++) {
        sum = sum + map[keys[i]];
    }
    return sum;
}

module.exports = function exportTsv(rows) {
    const lines = ['date\tcategory\tmemo\tamount'];
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        lines.push([cell(r.date), cell(r.category), cell(r.memo), money(r.amount)].join('\t'));
    }
    const map = subtotals(rows);
    const keys = Object.keys(map).sort();
    for (let i = 0; i < keys.length; i++) {
        lines.push('subtotal\t' + cell(keys[i]) + '\t\t' + money(map[keys[i]]));
    }
    lines.push('total\t\t\t' + money(total(rows)));
    return lines.join('\n');
};

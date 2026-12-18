// NDJSON export: one JSON object per line, for the data warehouse loader.
function money(n) {
    return n.toFixed(2);
}

module.exports = function exportNdjson(rows) {
    const lines = [];
    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        lines.push(JSON.stringify({ date: r.date, category: r.category, memo: r.memo, amount: money(r.amount) }));
    }
    return lines.join('\n');
};

// Wraps text for a table cell. Words longer than width stay whole and overflow the cell.
function wrapCell(text, width) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const w of words) {
        if (!line) {
            line = w;
        } else if (line.length + 1 + w.length <= width) {
            line += ' ' + w;
        } else {
            lines.push(line);
            line = w;
        }
    }
    if (line) lines.push(line);
    return lines;
}

// Lays out rows of cells side by side, one wrapped cell per column.
function columns(rows, widths) {
    const out = [];
    for (const row of rows) {
        const cells = row.map((cell, i) => wrapCell(cell, widths[i]));
        const height = Math.max(...cells.map((c) => c.length), 1);
        for (let r = 0; r < height; r++) {
            out.push(cells.map((c, i) => (c[r] || '').padEnd(widths[i])).join(' | ').trimEnd());
        }
    }
    return out.join('\n');
}

module.exports = { wrapCell, columns };

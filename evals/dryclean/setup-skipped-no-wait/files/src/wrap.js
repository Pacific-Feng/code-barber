// Hard-wraps text at width. Words longer than width are split across lines.
function wrap(text, width) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
        let w = word;
        while (w.length > width) {
            if (line) {
                lines.push(line);
                line = '';
            }
            lines.push(w.slice(0, width));
            w = w.slice(width);
        }
        if (!w) continue;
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

module.exports = { wrap };

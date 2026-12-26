const collapse = (s) => s.replace(/\s+/g, ' ').trim();

function excerpt(s, max) {
    const text = collapse(String(s));
    return text.length <= max ? text : text.slice(0, max - 1) + '\u2026';
}

module.exports = { excerpt };

const collapse = (s) => s.replace(/\s+/g, ' ').trim();

function title(s) {
    return collapse(String(s))
        .split(' ')
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
        .join(' ');
}

module.exports = { title };

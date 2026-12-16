// Turns a title into a lowercase slug: "Hello, World!" -> "hello-world"
function slugify(title) {
    const lower = String(title).toLowerCase();
    let out = '';
    for (const ch of lower) {
        if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) {
            out += ch;
        } else {
            out += '-';
        }
    }
    while (out.includes('--')) {
        out = out.replace('--', '-');
    }
    while (out.startsWith('-')) {
        out = out.slice(1);
    }
    while (out.endsWith('-')) {
        out = out.slice(0, -1);
    }
    return out;
}

module.exports = { slugify };

// Reads KEY=VALUE pairs from .env, or .env.testing when NODE_ENV is test.
const fs = require('fs');
const path = require('path');

function load() {
    const file = process.env.NODE_ENV === 'test' ? '.env.testing' : '.env';
    const out = {};
    const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    for (const line of text.split('\n')) {
        const m = line.match(/^([A-Z_]+)=(.*)$/);
        if (m) {
            out[m[1]] = m[2].trim();
        }
    }
    return out;
}

module.exports = { load };

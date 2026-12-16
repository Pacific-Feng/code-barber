// Invoices API handlers.
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', '..', 'data', 'invoices');
const MAX_LIMIT = 50;
const FIELDS = ['number', 'amount'];

function escapeHtml(value) {
    return String(value)
        .split('&').join('&amp;')
        .split('<').join('&lt;')
        .split('>').join('&gt;')
        .split('"').join('&quot;');
}

function loadAll() {
    const out = [];
    const files = fs.readdirSync(DATA_DIR).sort();
    for (let i = 0; i < files.length; i++) {
        if (files[i].endsWith('.json')) {
            out.push(JSON.parse(fs.readFileSync(path.join(DATA_DIR, files[i]), 'utf8')));
        }
    }
    return out;
}

function list(req) {
    let page = parseInt(req.query.page, 10);
    if (isNaN(page) || page < 1) {
        page = 1;
    }
    let limit = parseInt(req.query.limit, 10);
    if (isNaN(limit) || limit < 1) {
        limit = 10;
    }
    if (limit > MAX_LIMIT) {
        limit = MAX_LIMIT;
    }
    let items = loadAll();
    if (req.query.q) {
        const q = String(req.query.q).toLowerCase();
        const matches = [];
        for (let i = 0; i < items.length; i++) {
            if (String(items[i].number).toLowerCase().includes(q)) {
                matches.push(items[i]);
            }
        }
        items = matches;
    }
    const start = (page - 1) * limit;
    return {
        status: 200,
        body: { page: page, limit: limit, total: items.length, items: items.slice(start, start + limit) },
    };
}

function get(req) {
    const id = req.params.id;
    if (!/^\d+$/.test(id)) {
        return { status: 400, body: { error: 'invalid id' } };
    }
    const file = path.join(DATA_DIR, id + '.json');
    if (!fs.existsSync(file)) {
        return { status: 404, body: { error: 'invoice not found' } };
    }
    return { status: 200, body: JSON.parse(fs.readFileSync(file, 'utf8')) };
}

function create(req) {
    if (!req.user || req.user.role !== 'admin') {
        return { status: 403, body: { error: 'forbidden' } };
    }
    const input = req.body || {};
    const record = {};
    for (let i = 0; i < FIELDS.length; i++) {
        const field = FIELDS[i];
        if (input[field] === undefined || input[field] === null || String(input[field]).trim() === '') {
            return { status: 422, body: { error: 'missing ' + field } };
        }
        record[field] = escapeHtml(String(input[field]).trim());
    }
    record.id = loadAll().length + 1;
    return { status: 201, body: record };
}

function csvCell(value) {
    let text = value === undefined || value === null ? '' : String(value);
    // Spreadsheet apps run cells starting with = + - @ as formulas.
    if (/^[=+\-@]/.test(text)) {
        text = "'" + text;
    }
    if (text.includes(',') || text.includes('"') || text.includes('\n')) {
        return '"' + text.split('"').join('""') + '"';
    }
    return text;
}

function toCsv(req) {
    if (!req.user || req.user.role !== 'admin') {
        return { status: 403, body: { error: 'forbidden' } };
    }
    const items = loadAll();
    const lines = [['id'].concat(FIELDS).join(',')];
    for (let i = 0; i < items.length; i++) {
        const row = [csvCell(items[i].id)];
        for (let j = 0; j < FIELDS.length; j++) {
            row.push(csvCell(items[i][FIELDS[j]]));
        }
        lines.push(row.join(','));
    }
    return { status: 200, body: lines.join('\n'), type: 'text/csv' };
}

module.exports = { list, get, create, toCsv };

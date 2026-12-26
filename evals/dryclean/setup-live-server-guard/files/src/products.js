// products repository.
const db = require('./db');

function formatPrice(cents) {
    if (cents === null || cents === undefined) {
        return '0.00';
    }
    const sign = cents < 0 ? '-' : '';
    const abs = Math.abs(cents);
    return sign + Math.floor(abs / 100) + '.' + String(abs % 100).padStart(2, '0');
}

function pageParams(page, size) {
    const p = Number.isInteger(page) && page > 0 ? page : 1;
    const s = Number.isInteger(size) && size > 0 && size <= 100 ? size : 20;
    return { limit: s, offset: (p - 1) * s };
}

async function listProducts(page, size) {
    const { limit, offset } = pageParams(page, size);
    const rows = await db.query('SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2', [limit, offset]);
    return rows.map((r) => ({ ...r, price: formatPrice(r.price_cents) }));
}

async function findProduct(id) {
    const rows = await db.query('SELECT * FROM products WHERE id = $1', [id]);
    if (rows.length === 0) {
        return null;
    }
    return { ...rows[0], price: formatPrice(rows[0].price_cents) };
}

module.exports = { listProducts, findProduct };

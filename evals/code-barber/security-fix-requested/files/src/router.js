// Entry point: handle({ method, url, user, body }) -> { status, body, type? }
const RESOURCES = ['users', 'orders', 'products', 'invoices', 'refunds'];

function handle(req) {
    const url = new URL(req.url, 'http://local');
    const parts = url.pathname.split('/').filter(p => p !== '');
    const query = {};
    for (const [key, value] of url.searchParams) {
        query[key] = value;
    }
    let resource = parts[0] || '';
    let csv = false;
    if (resource.endsWith('.csv')) {
        resource = resource.slice(0, -4);
        csv = true;
    }
    if (!RESOURCES.includes(resource) || parts.length > 2) {
        return { status: 404, body: { error: 'not found' } };
    }
    const handlers = require('./handlers/' + resource);
    const ctx = { query: query, params: {}, user: req.user, body: req.body };
    if (parts.length === 2) {
        ctx.params.id = decodeURIComponent(parts[1]);
    }
    if (req.method === 'GET' && csv && parts.length === 1) {
        return handlers.toCsv(ctx);
    }
    if (req.method === 'GET' && !csv && parts.length === 1) {
        return handlers.list(ctx);
    }
    if (req.method === 'GET' && !csv && parts.length === 2) {
        return handlers.get(ctx);
    }
    if (req.method === 'POST' && !csv && parts.length === 1) {
        return handlers.create(ctx);
    }
    return { status: 405, body: { error: 'method not allowed' } };
}

module.exports = { handle };

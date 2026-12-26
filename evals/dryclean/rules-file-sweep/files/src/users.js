const { users } = require('./db');

function pageOf(query) {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const size = Math.min(20, Math.max(1, parseInt(query.size, 10) || 10));
    return { page, size };
}

function slice(rows, query) {
    const { page, size } = pageOf(query);
    return { page, size, total: rows.length, items: rows.slice((page - 1) * size, page * size) };
}

function notFound(what) {
    return { status: 404, body: { error: what + ' not found' } };
}

function list(query) {
    const rows = users.map(u => ({ id: u.id, name: u.name, email: u.email }));
    return { status: 200, body: slice(rows, query) };
}

function get(id) {
    const user = users.find(u => u.id === Number(id));
    if (!user) return notFound('user');
    return { status: 200, body: user };
}

module.exports = { list, get };

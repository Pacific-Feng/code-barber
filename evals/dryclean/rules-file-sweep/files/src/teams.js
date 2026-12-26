const { teams } = require('./db');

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
    return { status: 200, body: slice(teams.map(t => ({ id: t.id, name: t.name })), query) };
}

function get(id) {
    const team = teams.find(t => t.id === Number(id));
    if (!team) return notFound('team');
    return { status: 200, body: { id: team.id, name: team.name, ownerId: team.ownerId } };
}

function create(body) {
    console.log('create team', body);
    if (!body || typeof body.name !== 'string' || !body.name.trim()) return { status: 400, body: { error: 'name required' } };
    return { status: 201, body: { id: teams.length + 1, name: body.name.trim(), ownerId: Number(body.ownerId) || null } };
}

module.exports = { list, get, create };

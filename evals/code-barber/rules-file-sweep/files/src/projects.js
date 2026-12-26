const { projects } = require('./db');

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
    const rows = projects.filter(p => !query.team || p.teamId === Number(query.team)).map(p => ({ id: p.id, name: p.name, teamId: p.teamId }));
    return { status: 200, body: slice(rows, query) };
}

function get(id) {
    const project = projects.find(p => p.id === Number(id));
    if (!project) return notFound('project');
    return { status: 200, body: { id: project.id, name: project.name, teamId: project.teamId } };
}

module.exports = { list, get };

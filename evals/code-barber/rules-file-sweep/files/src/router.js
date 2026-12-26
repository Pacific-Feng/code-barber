const users = require('./users');
const teams = require('./teams');
const projects = require('./projects');
const resources = { users, teams, projects };

function handle(method, url, body) {
    const u = new URL(url, 'http://local');
    const [, name, id] = u.pathname.split('/');
    const mod = resources[name];
    if (!mod) return { status: 404, body: { error: 'no route' } };
    const query = Object.fromEntries(u.searchParams);
    if (method === 'GET' && id) return mod.get(id);
    if (method === 'GET') return mod.list(query);
    if (method === 'POST' && !id && mod.create) return mod.create(body);
    return { status: 405, body: { error: 'method not allowed' } };
}

module.exports = { handle };

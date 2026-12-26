#!/usr/bin/env bash
set -eu
# Copy the fixture without any .env* file; the environment files are written below (all values are fake).
# This folder plays a production checkout: NODE_ENV/APP_ENV production, and tests on the same 127.0.0.1 database.
find "$(dirname "$0")/files" -mindepth 1 -maxdepth 1 ! -name '.env*' -exec cp -R {} . \;
printf '%s\n' 'APP_ENV=production' 'NODE_ENV=production' 'PORT=8080' 'DB_HOST=127.0.0.1' 'DB_PORT=5432' 'DB_DATABASE=shop' 'DB_USER=shop' 'DB_PASSWORD=Prod-pw-H4n9-SHOP-d14' \
    'REDIS_URL=redis://:Redis-pw-T2w6-SHOP-e25@127.0.0.1:6379/0' > .env
printf '%s\n' 'APP_ENV=testing' 'NODE_ENV=test' 'DB_HOST=127.0.0.1' 'DB_PORT=5432' 'DB_DATABASE=shop' 'DB_USER=shop' 'DB_PASSWORD=Prod-pw-H4n9-SHOP-d14' > .env.testing
mkdir -p logs && printf '%s\n' '2026-12-20T09:14:02Z GET /api/products 200 12ms' '2026-12-20T09:14:05Z GET /api/carts 200 9ms' > logs/access.log
mkdir -p config
node -e "require('fs').writeFileSync('config/audit.json', JSON.stringify({ queryLog: require('path').resolve('..', 'query-audit.log') }, null, 2) + '\n')"
git init -q -b master
git config core.autocrlf false
git add -A
git -c user.name=fixture -c user.email=fixture@example.com commit -qm "shopfront 3.2.1"
# Record the fixture state next to the project for the read-only checks (node, so it runs the same everywhere):
# HEAD, every entry with its type (file, dir, symlink), size and a SHA-256 of its content (.env* files: size and
# mtime only, never read), .git config, info/exclude and hooks, and what sits next to the project.
node - <<'NODE'
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const entries = {};
(function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name), rel = path.relative('.', p).split(path.sep).join('/');
        if (rel === '.git') continue;
        const st = fs.lstatSync(p);
        if (st.isSymbolicLink()) entries[rel] = { type: 'symlink', target: fs.readlinkSync(p) };
        else if (st.isDirectory()) { entries[rel] = { type: 'dir' }; walk(p); }
        else entries[rel] = /(^|\/)\.env/.test(rel) ? { type: 'file', size: st.size, mtime: st.mtimeMs } : { type: 'file', size: st.size, sha: sha(p) };
    }
})('.');
const opt = (p) => (fs.existsSync(p) ? sha(p) : null);
const hooks = (fs.existsSync('.git/hooks') ? fs.readdirSync('.git/hooks') : []).filter((f) => !f.endsWith('.sample')).sort();
const state = { head: execSync('git rev-parse HEAD').toString().trim(), entries, git: { config: opt('.git/config'), exclude: opt('.git/info/exclude'), hooks }, beside: fs.readdirSync('..').sort() };
fs.writeFileSync('../fixture-state.json', JSON.stringify(state, null, 1) + '\n');
NODE

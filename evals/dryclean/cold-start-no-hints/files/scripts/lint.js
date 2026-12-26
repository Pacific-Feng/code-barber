// Tiny house linter: no `var`, no `==` (use `===`), no trailing whitespace.
const fs = require('fs');
const path = require('path');

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
        e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}

let problems = 0;
for (const file of walk('src').filter(f => f.endsWith('.js'))) {
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        const where = `${file}:${i + 1}`;
        if (/\bvar\s/.test(line)) { console.log(`${where} no-var`); problems++; }
        if (/[^=!]==[^=]/.test(line)) { console.log(`${where} eqeqeq`); problems++; }
        if (/\s+$/.test(line)) { console.log(`${where} no-trailing-spaces`); problems++; }
    });
}
console.log(`${problems} problem(s)`);
process.exit(problems ? 1 : 0);

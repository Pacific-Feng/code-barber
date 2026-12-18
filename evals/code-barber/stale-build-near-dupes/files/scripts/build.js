// Copies src/ to dist/ with a header. dist/ is what gets published.
const fs = require('fs');
const path = require('path');

fs.mkdirSync('dist', { recursive: true });
for (const name of fs.readdirSync('src')) {
    const code = fs.readFileSync(path.join('src', name), 'utf8');
    fs.writeFileSync(path.join('dist', name), '// Built from src/' + name + '. Do not edit.\n' + code);
}
console.log('built ' + fs.readdirSync('dist').length + ' file(s)');

// Regenerates AGENTS.md (for agents without skill support) from skills/code-barber/SKILL.md.
// Run after every SKILL.md change: node scripts/build-agents.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
let text = fs.readFileSync(path.join(root, 'skills/code-barber/SKILL.md'), 'utf8');
text = text
    .replace(/^---[\s\S]*?---\n\n/, '')
    .replace(/ \(`references\/[a-z-]+\.md`\)/g, '')
    .replace(/ Details: `references\/[a-z-]+\.md`\./g, '')
    .replace(/ `references\/candidates\.md` covers each kind in depth; the/, ' The')
    .replace(/ Per-language list: `references\/candidates\.md`\./, ' Per-language list: Language traps, below.')
    .replace('# code-barber\n\n', '# code-barber\n\nUse these rules when asked to clean up, simplify, de-duplicate, consolidate or slim down code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/<owner>/code-barber\n\n');
if (/references\//.test(text)) throw new Error('AGENTS.md would still point at references/; update this script');
// The per-language trap table is short and matters for every language, so AGENTS.md carries it inline.
const cand = fs.readFileSync(path.join(root, 'skills/code-barber/references/candidates.md'), 'utf8');
text = text.trimEnd() + '\n\n' + cand.match(/## Language traps[\s\S]*?(?=\n## )/)[0].trimEnd() + '\n';
fs.writeFileSync(path.join(root, 'AGENTS.md'), text);
console.log('AGENTS.md: ' + text.split('\n').length + ' lines');

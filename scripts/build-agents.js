// Regenerates AGENTS.md (for agents without skill support) from skills/code-barber/SKILL.md.
// Run after every SKILL.md, references/traps.md, references/isolation.md or references/parallel-zones.md change: node scripts/build-agents.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, 'skills/code-barber', p), 'utf8').replace(/\r\n/g, '\n');
let text = read('SKILL.md')
    .replace(/^---[\s\S]*?---\n\n/, '')
    .replace(/`references\/traps\.md`/g, 'Traps (below)')
    .replace(/\(`references\/isolation\.md`\)/g, '(see Isolation below)')
    .replace(/`references\/isolation\.md`/g, 'Isolation (below)')
    .replace(/`references\/parallel-zones\.md`/g, 'Parallel zones (below)')
    .replace(/ \([^()]*`references\/[a-z-]+\.md`[^()]*\)/g, '')
    .replace('# code-barber\n\n', '# code-barber\n\nUse these rules when asked to clean up, simplify, de-duplicate, consolidate, de-bloat or speed up code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/Pacific-Feng/code-barber\n\n');
if (/references\//.test(text)) throw new Error('AGENTS.md would still point at references/; update this script');
// Traps matter for every language and agents without skills cannot open references, so AGENTS.md carries them inline.
const traps = read('references/traps.md').replace(/^# .*\n/, '## Traps\n').replace(/^## (?!Traps)/gm, '### ');
const zones = read('references/parallel-zones.md').replace(/^# .*\n/, '## Parallel zones\n').replace(/^## (?!Parallel)/gm, '### ').replace(/`references\/traps\.md`/g, 'Traps')
    .replace(/ as in `references\/environment-setup\.md` 2b/g, ' as in Baseline and canary, step 2 (Workspace)');
// The isolation guards protect live servers and databases, so agents without references must get them too.
const isolation = read('references/isolation.md').replace(/^# .*\n/, '## Isolation\n').replace(/^## (?!Isolation)/gm, '### ')
    .replace(/ \([^()]*`references\/[a-z-]+\.md`[^()]*\)/g, '');
text = text.trimEnd() + '\n\n' + isolation.trimEnd() + '\n\n' + traps.trimEnd() + '\n\n' + zones.trimEnd() + '\n';
if (/references\//.test(text)) throw new Error('AGENTS.md would still point at references/; update this script');
fs.writeFileSync(path.join(root, 'AGENTS.md'), text);
console.log('AGENTS.md: ' + text.split('\n').length + ' lines');

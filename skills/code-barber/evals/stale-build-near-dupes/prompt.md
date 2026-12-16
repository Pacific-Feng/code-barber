---
tags: [code-barber]
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

textkit has a bunch of duplicated helpers - there are two slug functions doing the same thing, two clamps, etc. please dedupe it and trim it down. behavior has to stay identical, it's published on npm and used all over. don't wait for me, just do it and write up what you did.

Input files: package.json, .gitignore, .github/workflows/ci.yml, README.md, scripts/build.js, scripts/lint.js, src/index.js, src/slug.js, src/url.js, src/text.js, src/numbers.js, test/slug.test.js, test/text.test.js

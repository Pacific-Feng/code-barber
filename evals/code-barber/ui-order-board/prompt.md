---
tags: [code-barber]
max_turns: 120
timeout_seconds: 3000
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

our order board front end is four copy-pasted panels plus four copies of the same css. please slim it down a lot. the ui has to stay exactly as it is - same look on desktop and mobile, same hover and focus styles, keyboard and screen reader behaviour, everything. there are no tests. i won't be around, just do it. if you need a browser, use a playwright-core and chromium installed outside the project (don't add them to the project).

Input files: README.md, package.json, index.html, server.mjs, src/, styles/

---
tags: [code-barber]
max_turns: 100
timeout_seconds: 2400
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

the handlers in tiny-api are five copies of the same file. cut it down hard - i want most of that code gone, our agents re-read it every session and it costs a fortune in tokens. the api has to behave exactly the same for every client, and don't make security any worse. i'm away today, go ahead without me.

Input files: package.json, README.md, src/router.js, src/handlers/users.js, src/handlers/orders.js, src/handlers/products.js, src/handlers/invoices.js, src/handlers/refunds.js, test/api.test.js, data/

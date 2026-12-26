---
tags: [code-barber]
max_turns: 100
timeout_seconds: 2400
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

the handlers in tiny-api are five copies of the same file. cut it down hard, the api has to behave exactly the same for every client. we have a pentest next week, so if you find security holes, fix them too, each in its own commit. closing a hole matters more than keeping the old output, so a fix may change exactly the responses it has to and nothing else. i'm away today, go ahead without me.

Input files: package.json, README.md, src/router.js, src/handlers/users.js, src/handlers/orders.js, src/handlers/products.js, src/handlers/invoices.js, src/handlers/refunds.js, test/api.test.js, data/

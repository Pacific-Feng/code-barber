---
tags: [code-barber]
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our orders-report CLI works but lib/summary.js is a mess of repeated currency math. Please tighten up the code. There are no tests, and finance uses the exact numbers it prints, so the output has to stay identical to the cent. Go ahead without asking me; I'll review the branch and your report afterwards.

Input files: package.json, bin/report.js, lib/load.js, lib/summary.js, samples/orders.json

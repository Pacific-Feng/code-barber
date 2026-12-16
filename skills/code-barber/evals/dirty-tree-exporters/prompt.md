---
tags: [code-barber]
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

the exporters folder in ledger-export is copy-paste city - csv, json and tsv each have their own money formatting, totals and escaping. consolidate it. accounting diffs these files every month so the output must not change at all. i'm midway through something else in this repo, just do your thing, no need to check with me.

Input files: package.json, README.md, bin/export.js, exporters/csv.js, exporters/json.js, exporters/tsv.js, exporters/ndjson.js, test/csv.test.js, samples/ledger.json

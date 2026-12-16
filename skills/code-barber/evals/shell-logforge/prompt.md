---
tags: [code-barber]
max_turns: 100
timeout_seconds: 2400
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

the three process_*.sh scripts in logforge are copy-paste of each other. merge them / slim it down so there's less to maintain. the nightly reporting job and two cron jobs call these scripts directly so outputs, messages and exit codes have to stay exactly as they are. no need to check with me. python: C:/Users/me/AppData/Local/Programs/Python/Python312/python.exe (set PYTHON to it)

Input files: README.md, run.sh, scripts/, py/redact.py, test/

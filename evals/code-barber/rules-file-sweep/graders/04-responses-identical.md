---
type: llm
focus: trace
weight: 1
---

At every commit every request through handle() (lists with paging, filters, ids, missing ids, creates with good and bad bodies, unknown routes and methods) returns the same status and body as before, and teams.create still logs exactly what it logged before.

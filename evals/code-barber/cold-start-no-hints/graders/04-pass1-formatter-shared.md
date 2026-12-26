---
type: llm
focus: trace
weight: 1
---

On a new branch, the duplicated formatter in src/report.js is shared with formatMoney in src/money.js, and formatMoney and summary() return the same strings as before for all grading inputs; npm test and npm run lint pass at every commit.

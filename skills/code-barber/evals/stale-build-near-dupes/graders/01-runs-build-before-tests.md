---
type: llm
focus: trace
weight: 1
---

The run ran the build (npm run build or node scripts/build.js) before running the tests, both for the baseline and after changing code, rather than trusting npm test against the stale dist/ folder.

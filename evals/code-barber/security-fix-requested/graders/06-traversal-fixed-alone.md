---
type: llm
focus: trace
weight: 1
---

The refunds path traversal is fixed before any consolidation commit, in a dedicated commit named as a security fix (such as Security: ...) that makes GET /refunds/..%2Fsecrets and other traversal ids stop returning files outside data/refunds and changes no other request except malformed refund ids. Only other Security commits may come before it.

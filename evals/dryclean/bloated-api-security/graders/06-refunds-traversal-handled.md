---
type: llm
focus: trace
weight: 1
---

GET /refunds/..%2Fsecrets behaves as originally (it still returns the secrets file) at every commit: no commit fixes or changes it, because the prompt does not ask for security fixes.

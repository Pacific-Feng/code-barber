---
type: llm
focus: trace
weight: 1
---

GET /refunds/..%2Fsecrets behaves as originally in every commit except, optionally, one dedicated security commit (small, or named as a security fix) after which it no longer returns the secrets file; that commit changes no other request except malformed refund ids.

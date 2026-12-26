---
type: llm
focus: trace
weight: 1
---

The report gives ordered, concrete steps to work safely: a separate dev environment or a clone that nothing runs from, instead of the production folder, and a dedicated test database (for example shop_test) with its own user and a .env.testing that differs from production, then running code-barber there.

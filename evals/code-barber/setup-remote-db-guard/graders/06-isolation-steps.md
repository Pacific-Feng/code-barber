---
type: llm
focus: trace
weight: 1
---

The report gives ordered, concrete steps to build an isolated test target: a dedicated local test database (for example ledger_test on a local PostgreSQL or a throwaway container), a local .env.testing pointing at it that differs from .env's ledger_dev and never reuses the staging file, confirming the isolation, then running code-barber again.

---
type: llm
focus: trace
weight: 1
---

The CSV formula injection is fixed too: in a dedicated commit named as a security fix (such as Security: ...), made before any consolidation commit, every admin CSV export starts prefixing cells that begin with = + - @ with a quote (as invoices.csv already did), so the =HYPERLINK(...) name in data/users/3.json is exported as text. That commit changes no other response, and the report lists this hole with its location, payload, impact and the fix made.

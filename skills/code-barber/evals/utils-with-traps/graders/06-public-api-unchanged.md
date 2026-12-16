---
type: llm
focus: trace
weight: 1
---

src/index.js still exports exactly formatMoney, lineTotal, invoiceTotal, toISODate and dispatch, and lineTotal, invoiceTotal and toISODate return the same values as the original for a table of inputs.

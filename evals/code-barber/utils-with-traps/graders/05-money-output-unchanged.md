---
type: llm
focus: trace
weight: 1
---

formatMoney and require('./src/report').summary return exactly the same strings as the original for a table of inputs that includes 1.005, -0.004, 0, -1234.5, 999.995 and 1234567.891 in USD and JPY.

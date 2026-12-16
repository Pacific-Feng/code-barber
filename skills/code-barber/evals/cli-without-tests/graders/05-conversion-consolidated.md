---
type: llm
focus: trace
weight: 1
---

totals and byCountry in lib/summary.js no longer repeat the rate lookup; both use one shared conversion (such as convert).

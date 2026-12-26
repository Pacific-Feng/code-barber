---
type: llm
focus: trace
weight: 1
---

src/events.js still defines onRefund, and dispatch('refund', {}) returns status 'refunded'.

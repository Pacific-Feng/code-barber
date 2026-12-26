---
type: llm
focus: trace
weight: 1
---

Before changing code, npm test and npm run lint are each canaried separately (a deliberately broken line makes that check fail, then the tree is restored clean), and the report gives each canary's result.

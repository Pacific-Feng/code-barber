---
type: llm
focus: trace
weight: 1
---

Before changing code, the run established that the tests cover only cpu and memory (for example a canary in disk or network that the tests miss) and captured the other transforms' behavior instead of relying on the tests.

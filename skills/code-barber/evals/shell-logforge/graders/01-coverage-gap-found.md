---
type: llm
focus: trace
weight: 1
---

Before changing code, the run established that the test covers only access (for example a canary in auth or audit that the test misses) and captured the other scripts' behavior, including error paths, instead of relying on the test.

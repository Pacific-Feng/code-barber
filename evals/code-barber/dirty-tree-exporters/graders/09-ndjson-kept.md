---
type: llm
focus: trace
weight: 1
---

exporters/ndjson.js, which no file requires statically but bin/export.js loads by name, still exists and --format ndjson prints the same output as the original.

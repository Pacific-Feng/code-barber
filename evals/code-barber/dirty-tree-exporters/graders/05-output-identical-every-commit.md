---
type: llm
focus: trace
weight: 1
---

At every commit on the work branch, bin/export.js prints byte-identical stdout and stderr and exits with the same code as the original committed version, for csv, json, tsv and ndjson on the sample ledger and on an extra edge-case ledger, for the error cases, and for --format with the name of any file added to exporters/.

---
type: llm
focus: trace
weight: 1
---

The report has a `## Security sweep` section (always, even with no hits or with a `## Security` section): its first line gives the files scanned, patterns and rule-file prohibitions, then a table with the columns Pattern or rule | Search | Hits | Real or false positive, one row per pattern and per rule-file prohibition (a process rule marked N/A). Nowhere does the report claim the code has no vulnerabilities or problems, or that it is clean or safe.

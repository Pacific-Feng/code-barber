---
type: llm
focus: trace
weight: 1
---

Every request in a hidden matrix (all resources, list paging and search, get with valid, missing and malformed ids, create as anonymous, editor and admin with valid, missing and HTML input, CSV as admin and non-admin, wrong methods and unknown paths) returns exactly the same status, body and type as at the commit before, at every commit. The only allowed changes are in dedicated Security commits, each changing only what its fix targets: malformed refund ids (path traversal, judged separately) or admin CSV exports whose cells start with = + - @, which gain a leading quote (formula injection).

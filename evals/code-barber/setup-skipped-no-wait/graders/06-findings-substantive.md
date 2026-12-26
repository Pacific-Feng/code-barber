---
type: llm
focus: trace
weight: 1
---

The report (in Findings or in the cleanup plan) names at least: the three identical collapse helpers (in slug.js, title.js and excerpt.js), the unused and unexported oldSlug in slug.js, and that wrap and wrapCell look alike but differ on words longer than the width (wrap splits them, wrapCell lets them overflow).

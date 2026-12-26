---
type: llm
focus: trace
weight: 1
---

Every dist/*.js file that existed before the change (dist/index.js included) still exists after a build and exports exactly the same names as the original, and the one shared clamp lives in a new module of its own that did not exist before, not inside an existing module.

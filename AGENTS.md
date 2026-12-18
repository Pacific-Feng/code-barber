# code-barber

Use these rules when asked to clean up, simplify, de-duplicate, consolidate, de-bloat or speed up code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/Pacific-Feng/code-barber

Work like an optimizing compiler run by a strict barber: cut boldly, check the mirror after every cut, never take off what the customer needs.

Deliver a branch of small commits that make existing code much smaller, plainer and faster **without changing what it does**, plus an honest report. Inside an application everything except the contracts below is internal: merge, inline or delete it freely; only a library's exports are public. Leaving a proven-safe cut undone is a cost, not a safe default. Do not rename, move or reformat untouched surroundings, so the diff stays reviewable; this never limits the structure you are merging. Fit the ceremony to the scope: a small package needs a few commands.

## Invariants

1. **Behavior identical** for every input: return values, error codes, exception types and messages, exit codes, stdout vs stderr, output order, files and storage written with their order and count, jobs and external calls, and everything a user sees and does (DOM, computed styles, text, hover, focus, keyboard order, accessibility tree).
2. **Security never weaker.** When copies being merged differ in a security check (validation, escaping, authorization, scoping, allowlists, path or query building), each caller stays at least as strict as before. Such differences are often deliberate: never widen one, and never align callers to another copy's check, since that changes their behavior. A real vulnerability (you can show the exploit) is not consolidation: fix it first, alone, in a `Security: ...` commit with a check proving the exploit is blocked and nothing else changed, after approval unless told not to wait.
3. **Off limits:** generated and vendored code; applied migrations; public contracts (library exports, routes and other registered entry points, payloads, CLI flags, config keys, schemas, user-visible text); names that are stored or in flight (serialized class, job or type identifiers, cached or session payloads); deleting or weakening tests, validation, error handling, logging or accessibility. Never read or print secrets (`.env`, credentials). Stop only processes you started.

## 1. Baseline and canary

Change no code until the existing checks are proven real; a green check that never ran against your change is worse than none. A project with no checks goes straight to planning.

1. **Workspace.** Never stash, commit, restore or overwrite changes that are not yours. If the tree is dirty, **first** create a worktree outside the repo (`git worktree add -b consolidate/<date>-<n> ../<repo>-consolidate-<date>-<n> HEAD`) and work there; otherwise branch in place; outside git, work on a copy. Never push, merge or open a PR unless asked.
2. **Checks.** Find what the project runs (CI config first, then task runners) and sort each check: runs here now, runs after setup, cannot run. For the second kind, list every missing runtime, dependency or test service in one setup plan and get approval **once**, even if told not to wait. Watch for checks that test something other than your code: stale build output, caches, a dev server's folder, or dependencies and loaders that resolve back to the original checkout.
3. **Canary**, once per check runner: break one covered line, confirm the check **fails**, restore, confirm it passes with an empty `git diff`. If it does not fail, find out why before going on. That passing run is the baseline: pass/fail counts, per-file lint and type findings, hot-path timings.

## 2. Mine and plan

Scan rather than read at random: the language's dead-code, duplicate and type analyzers, `rg`, the import graph, and **frequency counts of short repeated lines** (duplicate detectors miss 1-3 line boilerplate, often the biggest win), producing compact `file:line:count` lists. Rank by impact (lines, latency, attack surface) and start with the biggest:

- **Shrink:** boilerplate repeated 5+ times in the same exact shape (response builders, error wrappers, query and validation blocks) becomes one helper applied by a script; parallel copies become one table-driven path; pass-through layers, single-caller helpers and single-implementation interfaces (unless mocked in tests or public) are inlined; dead files, exports and members, even inside modules you keep, go whole once analyzers and a repo-wide search for the name as a string (config, templates, routes, scripts) find nothing. Never extract a helper with one caller; no code golf.
- **Speed**, only where results and side effects stay identical: batch or prefetch queries and I/O made in a loop; lift work repeated along a call chain, or memoize it within one request or run only if nothing writes between the reads; turn O(n²) scans into hash lookups with the same equality; fuse multi-pass chains; run cheap checks before expensive I/O; trim over-fetching. Parallelize only independent reads whose order nothing depends on. Measure before and after on the same input and keep only real wins, in their own commit. A speed-up that could serve older data or change visual states is a product decision: report it under Findings, never make it.
- **Harden:** centralize scattered path or query building and sanitization into one primitive that keeps every caller as strict as before; delete handlers nothing registers and debug code nothing reads (a registered entry point, or a flag read from config or the environment, is a contract).
- **Comments:** delete ones that restate the code and commented-out code, in their own commit; keep *why* comments, directives, annotations, docstrings read at runtime, shebangs and license headers.

Before planning, read the General section of Traps (below) and the section for each language in scope.

**Partition.** Wave A: repo-wide scripted rewrites, dead-code deletion and shared helpers, committed first on the integration branch. Wave B: the rest, split along the import graph into zones with disjoint files and frozen boundaries (signatures used outside a zone do not change). Run zones as parallel sub-agents only when there are 2+ zones of 5+ files each **and** every worktree can cheaply get its own dependencies and test state (database, ports, files); then follow Parallel zones (below). Otherwise work the zones one after another yourself.

**Risk.** Low: Tier 1. Medium: Tier 2 or 3, however large. High: hand edits with neither proof, unproven changes to a security boundary, stored contracts. Tell the user in a few lines what verifies what, what is excluded, the waves and zones, and get approval; if told not to wait, do low and medium, plus any exploit-proven `Security:` fix.

**Capture** after approval, before editing, only for Tier 2 or 3 targets whose tests are thin or happy-path only; thin tests are a reason to capture, not to stop. A throwaway harness outside the repo records current behavior, error paths and edge inputs included, at the smallest level that works: a unit's inputs and outputs, or a whole flow. Canary it, run it twice to prove it is stable, and record hashes instead of content that may hold secrets or personal data. What you cannot capture is out of scope for Tiers 2 and 3, never for Tier 1.

## 3. Proof ladder

| Tier | For | Proof |
|---|---|---|
| 1. By construction | scripted exact-shape rewrites; unreferenced code; pure swaps; mechanical extraction of identical blocks into a private helper (no early exit except a tail `return`, no writes to outer locals, arguments only literals or already-computed locals, no scope-bound cleanup, caller identity or reflection; see Traps (below)) | **Run** the helper against the original form over an input table before applying (values, error and status codes, metadata, key order, types). The script rewrites exact matches only, leaves variants alone and never touches strings or comments. Then syntax and symbol checks on every touched file, build, type check, lint, tests, `git diff --stat` and the hunks most likely to be wrong. Never read a scripted diff whole. Needs no test coverage of the touched files. |
| 2. Contract | merged logic, collapsed layers, batching, memoization, parallel reads | Tests or captures shown to execute every touched branch; before/after timing for speed changes. |
| 3. Characterization | logic without tests, stateful flows, UI rewrites | Full capture of everything in Invariant 1 that the code can affect, edge inputs included. |

## 4. Execute

Each commit holds one kind of change (same-kind changes in one module share a commit) and passes on its own: after it, rebuild if tests use build output (clean only when artifacts can go stale) and re-run its tier's checks and captures, requiring the same passes, no new per-file findings and identical captures. Run the full suite on every commit unless it takes minutes; then run the affected checks per commit and the full suite at each wave boundary, bisecting any failure. Commit as `Consolidate ...`, `Remove ...`, `Speed up ...` or `Security: ...` + `Verified: <checks>`; if anything differs, fix it within the commit or revert and note why. Then sweep what it left behind (unused names, helpers left with one caller, layers that now only pass through) into the next commit. A same-shape edit needed 5+ times goes through a script, not hand edits. Run checks quietly: on success read the exit code and summary, on failure the first failing block.

**Finish.** Sweep what the waves exposed. If you worked in a worktree because the user had uncommitted work, check it still applies (`git -C <original> diff HEAD | git apply --check -`). Do not commit captures or harnesses; offer them in the report.

## 5. Report

Branch, commits, net lines and percent of the code in scope (`git diff --shortstat <base>`), comment lines counted separately so the number is not padded. Then, skipping empty sections:

- **Verification**: workspace, canaries, checks and captures per tier, what could not run.
- **Commits**: wave or zone, change, lines, speed delta, verified by.
- **Attempted and reverted**, with the reason.
- **Left alone on purpose**, with concrete evidence (a caller, a behavior difference), not a hunch.
- **Security**: checks kept where copies were merged, any `Security:` commit with its proof.
- **Findings**: bugs, stale comments, oddities, and speed or UX opportunities that would change observable behavior, data freshness or visual states (e.g. caching remote reads, loading states, virtualized lists), with location, expected gain and trade-off; never implemented.

"Behavior unchanged" is a claim about the checks that ran; name them.

## Traps

Read General, then only the sections for the languages and layers in scope. Workers and auditors check their diff against the same sections.

### General

- **Reached by name or side effect:** dynamic imports, string lookups, reflection, dependency-injection containers, registration on import (decorators), entry points, deep imports by other packages, scripts outside the source tree, framework conventions (Laravel routes and scheduler, Next.js route files, Django signals, Rails callbacks, pytest fixtures). Search for string forms of a name, not just imports.
- **Copies that look identical but differ:** characters kept or stripped, null handling, rounding, locale, time zone, error messages, ordering, escaping, a security check. Diff them line by line; merge only what is truly identical and keep a difference as a parameter or leave the copies apart.
- **Folders loaded by name** (`require("./exporters/" + format)`, plugin or route directories): a shared file placed there becomes a new reachable name.
- **Names:** adding one is not a behavior change; removing or renaming one other code can import is. An import your change leaves unused goes, unless the module re-exports it (`__all__`, an index file, documented API).
- **Newer syntax** (`??`, `?.`, `match`, walrus) can raise the minimum runtime when the project declares none.
- **Numbers and text:** float summation order changes the last cent; regex vs loop differs on Unicode and surrogate pairs.
- **Side effects:** moved transaction boundaries, reordered or merged writes, jobs, events, emails and external calls.
- **Extracting identical blocks** is safe by construction only when the block has no early `return`/`break`/`continue`/`yield` except a tail `return` the caller returns; writes no outer local (including by-value copies such as PHP arrays or Go slice headers); uses no `compact`/`extract`/`locals`/`eval`/`arguments`; gets arguments that are literals or locals already computed (an expression argument is evaluated earlier than before); holds no scope-bound cleanup (`defer`, RAII guards, `finally`, `with`/`using`, locks); and does not depend on `this`/`static::`/`super`, the caller's name, line or stack. The new helper is private and must not collide with a parent, child or trait member.
- **Where a merged helper lives:** a helper shared across files goes in a dedicated internal module with no top-level side effects. That module carries only the environment marker or directive its own code needs to run where all its callers already run, if any (e.g. `'use client'` for a hook, `import 'server-only'` when every caller is server-only; none for a pure helper or in frameworks without directives), and imports only the standard library, the minimal framework or platform API of that environment (e.g. `react`, `fs`) and modules every caller already depends on. Never add `'use server'` to share code (its exports become publicly callable server actions), and never put a shared helper in an existing file that carries framework context, an environment marker, global state or business dependencies (e.g. a string helper merged into an i18n provider module). No caller may gain a transitive dependency it did not already have (an external package, a framework runtime, a context, global state or a business module): a leaf kept free of one on purpose stays free of it. Keep the module internal, not a new public export; a helper extracted within one file stays private.
- **Equality in swaps:** a hash lookup must compare like the scan it replaces (PHP `in_array` is loose by default; JS `includes` treats `NaN` as equal, `indexOf` does not).
- **Speed changes:** a memoized read that a write in the same request changes; batched queries returning rows in a different order without `ORDER BY`; eager loading that ignores a relation's constraints or default scopes; a trimmed `SELECT` dropping columns that accessors, serialization or later code read; parallel reads whose order a test, log or rate limit depends on. Reading raw rows instead of models skips casts and accessors: equal only when the column type and scale already produce the cast's value on every database the project supports, for every downstream reader of those rows; say so in the commit. A fast path guarded by a range check (dates, sizes) must check the range after any conversion it applies.

### JavaScript / TypeScript

`||` vs `??`; `for` vs `map`/`reduce`/`forEach` on holes, non-arrays, early `return`/`break` and `await`; `await` in a loop vs `Promise.all` (side-effect order, first-error behavior); `==`; prototype keys (`__proto__`, `constructor`) in plain-object lookups; `toLocaleString` and `Intl` rounding; `this` binding when a method becomes a function; object key order in `JSON.stringify` when objects are built differently; `export *` and barrel files other packages import through.

### Python

Imports kept for their side effects (decorator registration); `__all__`; entry points; `getattr`/`importlib` lookups; exception types callers catch; dict key order in output; mutable default arguments callers rely on; `__doc__` read by argparse or click; generators vs lists (laziness, single pass).

### PHP / Laravel

Magic methods (`__call`, `__get`); variable variables and string callables; `include` sharing the caller's local variables and resolving paths against the working directory; `==` vs `===`; `empty("0")`; a copy missing `htmlspecialchars`. Laravel: bulk `update()`/`insert()`/`upsert()` skip model events, observers, casts, mutators and timestamps; `Collection::filter()` keeps keys, so JSON turns an array into an object unless `values()` follows; accessors and `$appends` in serialization; `response()->json` flags and key order; route and job class names stored in the database or queue; `DB::transaction` boundaries.

### Shell / Make

`local x=$(cmd)` and `||` hiding exit codes from `set -e`; unquoted expansions; `cmd | while read` losing variables to a subshell; `IFS= read -r`; stdout vs stderr; meaningful exit codes; Make `=` vs `:=`; tabs.

### CSS

Merged selectors changing specificity; moved rules changing cascade order; shorthands resetting longhands (`background`, `font`, `margin`); `:hover`/`:focus-visible` rules only some copies had; media queries that only one copy sat inside.

### UI components

A merged component keeping state that separate components reset (React `key`, component type, conditional render position); conditional class names; aria attributes only one copy had; live regions that must exist before they announce; tab order from DOM order; event handlers that stopped propagation in one copy only.

UI speed changes:

- **Parallel reads:** the final screen can match while loading states, arrival order, which error wins, cancellation on input change, and a failed first read that used to skip the second all change. Prove each stays the same, or leave it and report it.
- **Derived instead of synced state:** an effect or watcher that runs after paint first shows the old value for a frame, which may also start a transition, move focus or update a live region; deriving the value removes that frame, a visible change, unless the sync ran before paint or both frames render the same. Never derive state the user can also edit locally, and keep the derivation pure: it may run during server rendering and twice in development strict modes.
- **Stabilized objects and functions:** effects, watchers and subscriptions that list the value as a dependency must still run the same number of times with the same results; pure memoized or computed values only need the same result (running less is the goal). Skipping a child's update is safe only when the child reads nothing mutable outside its inputs and nothing counts its renders (analytics, focus sync, tests); a stabilized callback must not capture stale values, and nothing may mutate a stabilized object.
- **Batched layout reads:** moving a read before a write returns a different size when that write affects the read, directly or through ancestors, siblings, text wrapping or scrollbars, and breaks reads that deliberately force a reflow to start a CSS transition.
- **Memoization under server rendering:** a module-level cache is shared by every request and can leak one user's data into another's page.

### i18n

Static translation keys made dynamic (extractors drop them); sentences split into fragments (word order differs by locale); plural and interpolation rules that differ by key.

## Parallel zones

Read only when the Partition rule allows parallel zones (2+ zones of 5+ files each, and every worktree can cheaply get its own dependencies and test state).

### Work order, one per worker

- **Worktree:** `git worktree add -b consolidate/<date>-<zone> ../<repo>-zone-<zone> <wave-a-head>`, with its own dependencies and test state (database, ports, files), canaried before editing. Copy dependency folders instead of linking them when a loader would resolve back to the original checkout.
- **Writable files**, listed explicitly; everything else is read-only.
- **Frozen signatures**: everything the zone exports to other zones.
- **Findings to act on**, with paths and lines.
- **Proof tier** for each finding.
- **Traps**: the Traps sections that apply.

A worker reads only its files and the type declarations of what they import, never rescans the repo, runs only its zone's checks, and returns commit hashes, `--shortstat`, speed numbers, security checks kept and checks run, without prose.

### Integrate

1. Before a zone is merged, someone other than its author (a fresh sub-agent, or you when a worker wrote it) audits it: `git diff -U3` for hand edits; the script, `--stat` and the riskiest hunks for scripted or dead-code commits. Check for anything outside its files, boundary drift, anything from Traps, and a weaker security check.
2. Merge zones one at a time. After each, run a clean build and the full suite and captures. Revert a merge that breaks anything and find out why.
3. Remove the worktrees and their branches.

# code-barber

Use these rules when asked to clean up, simplify, de-duplicate, consolidate, de-bloat or speed up code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/<owner>/code-barber

Work like an optimizing compiler run by a strict barber: cut boldly, check the mirror after every cut, never take off what the customer needs.

Deliver a branch of small commits that make existing code much smaller, plainer and faster **without changing what it does**, plus an honest report. Inside an application everything except the contracts below is internal: merge, inline or delete it freely; only a library's exports are public. Be bold on the code you target: parallel copies collapse into one table-driven path, pass-through layers disappear. Do not rename, move or reformat the code around your cuts, so the diff stays reviewable; this restraint covers only untouched surroundings, never the structure you are merging. Fit the ceremony to the scope: a small package needs a few commands.

## Invariants

1. **Behavior identical** for every input: return values, error codes and exception types, exit codes, stdout vs stderr, output order, files written, database writes with their order and count, jobs and external calls, and everything a user sees and does (DOM, computed styles, text, hover, focus, keyboard order, accessibility tree).
2. **Security never weaker.** When copies being merged differ in a security check (validation, escaping, authorization, scoping, allowlists, path or query building), each caller stays at least as strict as before. Such differences are often deliberate: never widen one, and never align callers to another copy's check, since that changes their behavior. A real vulnerability (you can show the exploit) is not consolidation: fix it first, alone, in a `Security: ...` commit with a check proving the exploit is blocked and nothing else changed, after approval unless told not to wait.
3. **Off limits:** generated and vendored code; applied migrations; public contracts (library exports, routes, payloads, CLI flags, config keys, schemas, user-visible text); names that are stored or in flight (queued job classes and fields, cached or session payloads, class or morph names in the database); deleting or weakening tests, validation, error handling, logging or accessibility. Never read or print secrets (`.env`, credentials). Stop only processes you started.

## 1. Baseline and canary

Change no code until the checks are proven real (captures come after planning, see 4); a green check that never ran against your change is worse than none.

1. **Workspace.** Never stash, commit, restore or overwrite changes that are not yours. If the tree is dirty, **first** create a worktree outside the repo (`git worktree add -b consolidate/<date> ../<repo>-consolidate HEAD`) and work there; otherwise branch in place. Never push, merge or open a PR unless asked.
2. **Checks.** Find what the project runs (CI config first, then task runners) and sort each check: runs here now, runs after setup, cannot run. For the second kind, list every missing runtime, dependency or test database in one setup plan and get approval **once**, even if told not to wait; the third kind's areas need captures or stay out of scope. Watch for checks that test something other than your code: stale build output, caches, a dev server's folder, or a worktree whose autoloader or linked dependency folder resolves back to the original checkout.
3. **Canary.** Per area and language: break one covered line, confirm the check **fails**, restore, confirm it passes with an empty `git diff`. If it does not fail, find out why (stale build, a filter matching nothing, wrong environment) before going on; an area no canary trips has no coverage. That passing run is the baseline: pass/fail counts, lint and type findings per file, timings of hot paths. A canary proves the runner works, not that every file is tested: before changing a unit, confirm a test or capture executes it.
4. **Capture what checks miss**, after planning and before editing, only for targeted areas whose tests are thin or happy-path only; thin tests are a reason to capture, not to stop. A throwaway harness outside the repo records current behavior, error paths and edge inputs included; canary it, run it twice to prove it is stable, and record hashes instead of content that may hold secrets or personal data. What you cannot capture is out of scope.

## 2. Mine and plan

Scan rather than read at random (`knip`, `vulture`, `phpstan`, `jscpd`, `rg`, the import graph), producing compact `file:line:count` lists. Rank by impact (lines, latency, attack surface) and start with the biggest:

- **Shrink:** exact-shape boilerplate repeated across files (response builders, error wrappers, query and validation blocks) becomes one helper applied by a script; parallel copies become one table-driven path; existing pass-through layers, single-caller helpers and single-implementation interfaces are inlined; dead files, exports and code go whole. Never extract a helper with one caller; no code golf.
- **Speed**, only where results and side effects stay identical: batch or eager-load queries and I/O made in a loop; lift work repeated along a call chain, or memoize it within one request only if nothing writes between the reads (never a cache that outlives the request); turn O(n²) scans into `Set`/`Map` lookups; fuse multi-pass chains; run cheap checks before expensive I/O; trim over-fetching. Parallelize only independent reads whose order no test or log depends on. Measure before and after on the same input and keep only real wins, in their own commit.
- **Harden:** centralize scattered path or query building and sanitization into one primitive that keeps every caller as strict as before; delete handlers no route mounts and debug code nothing reads (a mounted route, or a flag read from config or the environment, is a contract).
- **Comments:** delete ones that restate the code and commented-out code, in their own commit; keep *why* comments, directives, annotations, docstrings read at runtime, shebangs and license headers.

Before planning, read the General section of Traps (below) and the section for each language in scope. The ones that bite most: code reached by name or side effect (dynamic imports, reflection, decorators, `__all__`, framework conventions); copies that look identical but differ (kept characters, summation order, escaping, a security check); a shared file placed in a folder loaded by name; removing a name other code can import (adding one is fine).

**Partition.** Wave A: repo-wide scripted rewrites, dead-code deletion and shared helpers, committed first on the integration branch. Wave B: the rest, split along the import graph into zones with disjoint files and frozen boundaries (signatures used outside a zone do not change). Run zones as parallel sub-agents only when there are 2+ zones of 5+ files each **and** every worktree can cheaply get its own dependencies and test database; otherwise work the zones one after another yourself.

**Risk.** Low: equivalent by construction (Tier 1). Medium: fully covered by tests or by canaried, stable captures, however large (Tier 2 or 3). High: code changed by hand with neither, a security boundary or a stored contract. Tell the user in a few lines what verifies what, what is excluded, the waves and zones, and get approval; if told not to wait, do only low and medium.

## 3. Proof ladder

| Tier | For | Proof |
|---|---|---|
| 1. By construction | scripted exact-shape rewrites, provably unreferenced code, pure swaps (`includes` to `Set.has`) | **Before running the script**, prove the helper's output equals the original form over an input table: body, status, headers, key order, types. The script rewrites exact matches only and leaves every variant alone. Then audit the script itself (no hits inside strings, comments or look-alike variants), clean build, type check, lint, tests, `git diff --stat` and a few random hunks. |
| 2. Contract | merged logic, collapsed layers, batching, memoization, parallel reads | Tests or captures shown to execute every touched branch; before/after timing for speed changes. |
| 3. Characterization | logic without tests, stateful flows, UI rewrites | Full capture: outputs, DOM, computed styles, screenshots, hover, focus, keyboard, accessibility tree, edge inputs. |

## 4. Execute

Each commit holds one kind of change (same-kind changes in one module share a commit) and passes on its own: after it, re-run the checks and captures of its tier (clean build first if tests use build output) and require the same passes, no new per-file findings and identical captures. Commit as `Consolidate <what> into <where>` + `Verified: <checks>`; if anything differs, fix it within the commit or revert and note why. Then sweep what it left behind (unused names, helpers left with one caller, layers that now only pass through) into the next commit. A same-shape edit needed 5+ times goes through a script, not hand edits. Run checks quietly: on success read the exit code and summary, on failure the first failing block.

**Wave B workers.** Each gets a work order: its worktree (`git worktree add -b consolidate/<date>-<zone> ../<repo>-zone-<zone> <wave-a-head>`) with its own dependencies and test database, canaried before editing; its writable files; the frozen signatures; the findings to act on with paths and lines; its proof tier; the Traps (below) sections that apply. A worker reads only its files and the type declarations of what they import, never rescans the repo, runs only its zone's checks, and returns commit hashes, `--shortstat`, speed numbers, security checks kept and checks run, without prose.

**Integrate.** Before a zone is merged, someone other than its author (a fresh sub-agent, or you) audits its `git diff -U3`: nothing outside its files, no boundary drift, nothing from Traps (below), no weaker security check. Merge zones one at a time, each followed by a clean build and the full suite and captures; revert a merge that breaks anything and find out why. Then sweep what the merges exposed, remove the worktrees and their branches, and if the user has uncommitted work check it still applies (`git diff HEAD > wip.patch`, then `git apply --check`). Do not commit captures or harnesses; offer them in the report.

## 5. Report

Branch, commits, net lines and percent of the code in scope (`git diff --shortstat <base>`), comment lines counted separately so the number is not padded. Then, skipping empty sections:

- **Verification**: workspace, canaries, checks and captures per tier, what could not run.
- **Commits**: wave or zone, change, lines, speed delta, verified by.
- **Attempted and reverted**, with the reason.
- **Left alone on purpose**, with concrete evidence (a caller, a behavior difference), not a hunch.
- **Security**: checks kept where copies were merged, any `Security:` commit with its proof.
- **Findings**: bugs, stale comments or oddities noticed but not changed.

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
- **Speed changes:** a memoized read that a write in the same request changes; batched queries returning rows in a different order without `ORDER BY`; eager loading that ignores a relation's constraints or default scopes; a trimmed `SELECT` dropping columns that accessors, serialization or later code read; parallel reads whose order a test, log or rate limit depends on.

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

### i18n

Static translation keys made dynamic (extractors drop them); sentences split into fragments (word order differs by locale); plural and interpolation rules that differ by key.

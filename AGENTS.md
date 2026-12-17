# code-barber

Use these rules when asked to clean up, simplify, de-duplicate, consolidate or slim down code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/<owner>/code-barber

Work like an old-school barber: look before you cut, one snip at a time, check the mirror after every snip, and never take off what the customer needs.

Deliver a branch of small commits that make existing code smaller and plainer **without changing what it does**, each passing the checks the project passed before you started, plus an honest report. Aim big: the goal is code that is much cheaper to read and maintain, so look past one-off duplicates for structural cuts (parallel copies collapsed into one table-driven path, pass-through layers removed), not just a few lines here and there. Think of a layout legalizer: every change must stay legal (same behavior, security no weaker) while moving as little as possible; of two cuts that save the same, take the smaller diff, and never move, rename or reformat code you are not cutting. Fit the effort to the project: a small package needs a few commands, not ceremony.

Two things never give: **behavior stays identical** for every input, including everything a user sees and does (markup, styles, text, focus, keyboard and screen-reader behavior), and **security never gets weaker**. When copies being merged differ in a security check (validation, escaping, authorization, path or query building), the merged code must keep each caller at least as strict as before. Differing authorization, scoping or allowlists between copies are often deliberate; never widen an allowlist or drop a scope. A real vulnerability (one you can show an exploit for) is not consolidation: fix it only in its own commit (`Security: ...`) with a check that proves the exploit is blocked and nothing else changed, and get approval first unless told not to wait. If one copy lacks a check its siblings have and you can exploit it, that fix comes first; merge the copies after.

## 1. Readiness and baseline

Change no code until this is done; a green check that never ran against your change is worse than none.

1. **Ground rules.** Agree on scope or propose one. Off limits: generated and vendored code, applied migrations, public interfaces (exports, routes, payloads, CLI flags, config keys, schema, user-visible text, error codes and exception types, output order, stdout vs stderr, files written) and names that are stored or in flight (queued job classes and fields, cached or session payloads, class or morph names in the database). Inside an application, everything else is internal: merge, inline or delete it freely; only a library's exports are public. Never read or print secrets (`.env`, credentials). Stop only processes you started.
2. **Dirty tree.** Never stash, commit, restore or overwrite changes that are not yours. If the tree is dirty, **before anything else** create a worktree outside the repo folder (`git worktree add -b consolidate/<date> ../<repo>-consolidate HEAD`) and do everything there. Otherwise branch in place (`consolidate/<date>`). Never push, merge or open a PR unless asked.
3. **Find the checks** the project uses (CI config first, then task runners). If one needs a missing runtime, dependency or test database, list everything missing in one plan and get explicit approval **once** before installing. Watch for checks that run against something other than your code: build output (`dist/`), caches, a dev server's folder, or in a worktree or copy an autoloader or symlinked dependency folder that resolves back to the original checkout.
4. **Canary.** For each area and language in scope, break one line a check should cover, confirm the check **fails**, restore, confirm it passes and `git diff` is empty. If it does not fail, find out why (stale build, filter matching nothing, wrong environment) before going on; an area no canary trips has no coverage. A canary proves the runner works, not that every file is tested: before changing a unit or branch, confirm a test or capture executes it. The passing run after restoring is your baseline: record pass/fail counts and lint/type findings per file.
5. **Capture what checks miss.** No tests is not a reason to skip an area: for areas with no tests, or only happy-path tests, build a throwaway harness outside the repo and record current behavior before changing it: CLI stdout/stderr/exit codes, return values over a table of inputs, API responses, and for UI the DOM, computed styles and screenshots of every state. Include empty and null input, `"0"`, wrong types, names special to the language (`__proto__`, `constructor`), float rounding and summation order, non-ASCII text, paths with spaces, invalid arguments, missing files and failing subcommands; for UI also hover, focus, keyboard order and the accessibility tree. Canary the capture too. Where a response could contain secrets or personal data (exploit probes, config reads), record a hash, never the content. An area you cannot capture is out of scope.

## 2. Plan

Look for structural cuts first: parallel copies (three or more similar handlers, components, style blocks) become one table-driven path; pass-through layers, single-caller helpers and single-implementation interfaces that already exist get inlined; dead code goes whole; boilerplate repeated across many files (response building, error wrapping, query snippets) becomes one helper, rewritten by a script that changes only occurrences of the exact same shape and leaves every variant alone. Leftover small duplicates come last. Find candidates; for a large repo use the project's tools or a systematic search (`knip`, `vulture`, `phpstan`, `shellcheck`, `stylelint`, `jscpd`, `rg` for names with no references) rather than reading at random. For each: what, where, lines saved, risk, evidence it is safe. The traps that matter most:

- Code that looks dead but is reached by name or by side effect: dynamic imports, string lookups and reflection, registration on import (decorators), `__all__` and entry points, magic methods, framework conventions, deep imports by other packages.
- Copies that look identical but are not: different characters kept, different summation order, different escaping. Diff them line by line.
- Rewrites that change semantics: `for` → `map`/`reduce`, `||` → `??`, loose vs strict equality, newer syntax raising the minimum runtime, regex vs loop on Unicode, shell quoting and exit codes, CSS rule order and shorthands, UI component identity (state kept or reset), static i18n keys made dynamic, bulk database writes that skip model events, observers and casts, moved transaction boundaries or reordered writes, jobs and external calls. Per-language list: Language traps, below.
- A shared helper placed in a folder loaded by name becomes a new reachable name; put it elsewhere.
- Copies that differ only in a security check: merging them onto the weaker copy opens a hole.
- Names: adding one is not a behavior change; removing or renaming one other code can import is. An import your change leaves unused goes, unless the module re-exports it (`__all__`, an index file, documented API).

Speed counts too, but only where results and side effects (writes, their order and count, jobs, external calls) stay identical: repeated queries in a loop, work repeated inside a loop that does not change, redundant I/O, and detours code grows when features are bolted on one at a time (the same data loaded or walked several times, a value recomputed in each copy). Measure before and after with the same input; keep the change only if it is faster, report the numbers, and keep it in its own batch. No new caches, concurrency or reordering.

Comments cost tokens too: delete ones that only restate the code and commented-out code, in their own batch. Keep ones that explain *why* (business rules, deliberate quirks, workarounds, security reasons): without them the next reader "fixes" the quirk. A comment that looks stale stays unless the code provably contradicts it; flag it in Findings. Never touch text that does something: docstrings read at runtime, lint and type directives, docblock types and annotations, shebangs, license headers, bundler or framework magic comments.

Not consolidation: code golf; extracting a helper with one caller; deleting or weakening tests, validation, error handling, logging, security or accessibility; "fixing" behavior (report it instead).

Tell the user in a few lines what will verify what, what is excluded, and the batches you plan, and get approval. If told not to wait, do only low and medium risk batches. A structural change whose behavior is fully covered by tests or captures is medium risk, however large; so is a change that is equivalent by construction: an exact-shape rewrite whose helper you checked gives the same output (body, status, headers, key order, types) as the original form over a table of inputs. Thin tests are a reason to capture, not to stop. High risk means uncovered code you changed by hand, a security boundary or a stored contract.

## 3. Batches

One kind of change per batch; group same-kind changes in one module into one batch rather than splitting them. For each:

1. Apply it in the project's existing style.
2. Re-run the baseline checks and captures (clean-build first if tests use build output). Same passes, no new per-file findings, captures identical.
3. All match: commit (`Consolidate <what> into <where>` + `Verified: <checks>`). Anything differs: fix if small and within the batch, otherwise revert and note why.
4. Sweep what the batch left behind: names now unused, helpers left with one caller, layers that now only pass through. They go in the next batch.

Every commit must pass on its own. Do not commit your captures or new tests unless the user asked; offer them in the report. If the user has uncommitted work, check it still applies to your branch (`git diff HEAD > wip.patch`, then `git apply --check` in the worktree).

## 4. Report

Branch, commits, net lines and percent of the code in scope (`git diff --shortstat <base>`), with comment lines counted separately so the number is not padded. Then, skipping empty sections:

- **Verification**: where the work happened, checks and captures used, canary results, what could not run.
- **Batches**: commit, change, lines, verified by.
- **Attempted and reverted**, with the reason.
- **Left alone on purpose**, with concrete evidence (a caller, a behavior difference), not a hunch.
- **Security**: checks preserved where copies were merged, and any `Security:` commit with its proof.
- **Findings**: bugs or oddities noticed but not changed.

"Behavior unchanged" is a claim about the checks that ran; name them.

## Language traps

Ways a "same" rewrite changes behavior, by language. Check the ones that apply before merging copies.

| Language | Traps |
|----------|-------|
| JavaScript / TypeScript | `||` vs `??`, `for` vs `map` on holes and non-arrays, `==`, prototype keys, `toLocaleString` and `Intl` rounding, `this` binding when a method becomes a function |
| Python | imports kept for their side effects (decorator registration), `__all__`, entry points, `getattr`/`importlib` lookups, exception types callers catch, dict key order in output, mutable default arguments callers rely on, `__doc__` read by argparse or click |
| PHP | magic methods (`__call`, `__get`), variable variables, string callables, `include` sharing the caller's local variables and resolving paths against the working directory, `==` vs `===`, `empty("0")`, a copy missing `htmlspecialchars` |
| Shell / Make | `local x=$(cmd)` and `||` hiding exit codes from `set -e`, unquoted expansions, `cmd | while read` losing variables to a subshell, `IFS= read -r`, stdout vs stderr, meaningful exit codes, Make `=` vs `:=`, tabs |
| CSS | merged selectors changing specificity, moved rules changing cascade order, shorthands resetting longhands (`background`), `:hover`/`:focus-visible` rules only some copies had |
| UI components | a merged component keeping state that separate components reset (React `key`, component type), conditional class names, aria attributes only one copy had, live regions that must exist before they announce |
| i18n | static keys made dynamic (extractors drop them), sentences split into fragments (word order differs by locale) |

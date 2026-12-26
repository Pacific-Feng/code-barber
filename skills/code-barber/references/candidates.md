# Consolidation candidates: what to look for and how to confirm it is safe

Each kind below lists how to find it, how to confirm it, and the traps. Ranked roughly from usually safest to usually riskiest.

## 1. Dead code

**Find:** unused exports, functions, classes, components, files, CSS classes, feature flags that are always on or off, config keys nothing reads, dependencies nothing imports. Tools help: `knip`/`ts-prune` (TS), `vulture` (Python), `deadcode`/`staticcheck` (Go), `cargo udeps`/compiler warnings (Rust), IDE "find usages".

**Confirm:** search the whole repo for the name, **including string forms**: dynamic imports, reflection, routes/config that name classes by string, templates, dependency-injection containers, serialization by field name, test fixtures, scripts outside the main source tree, and other repos if this is a library. Check whether it is a public entry point of a package (exported from the index, documented, listed in `exports`).

**Traps:** framework conventions call code by name without an import (Laravel controllers and commands from route and scheduler files, Next.js route files, Django signals, Rails callbacks, pytest fixtures, migrations). Translation keys built at runtime (`t('type_' + kind)`). Code kept for a scheduled job or rollback. When in doubt, leave it and list it under "left alone on purpose".

## 2. Duplicated logic

**Find:** the same block in several places (copy-pasted helpers, repeated validation, repeated query building, the same formatting code in several components). Look for near-duplicates too: same structure, different names. `jscpd`, `pmd cpd` and `simian` find clones across languages.

**Confirm:** diff the copies side by side. Consolidate only the part that is truly identical in behavior, including edge cases: null handling, rounding, locale, time zone, error messages, ordering, side effects. If copies differ, keep each difference as an argument or table entry; a difference alone is no reason to leave them apart, except in an access check (`references/traps.md`).

**Traps:** two copies that look the same but that the project itself says must evolve separately (a comment, a doc, a versioned public API next to an internal one); name that as the reason, never assume it. Duplicates in tests are often deliberate: each test should read on its own.

## 3. Hand-rolled versions of what is already available

**Find:** custom helpers that re-implement something in the language's standard library, the framework, or a dependency the project already has (deep clone, debounce, date formatting, query string building, array chunking, retry loops, path joining, UUIDs). Also local re-implementations of a utility that exists elsewhere in the same repo.

**Confirm:** compare semantics exactly, not by name. `Array.prototype.flat` vs a custom flatten with depth; `Intl.NumberFormat` vs manual thousands separators (locale!); `str.title()` vs a custom capitalizer (apostrophes!). Write a quick characterization check over representative inputs, including the odd ones.

**Traps:** do not add a new dependency to save lines; that is a different trade: suggest it under Decisions for you.

## 4. Needless indirection

**Find:** wrappers that only forward their arguments, interfaces or abstract classes with one implementation and no test double, factories that build one thing, layers that pass data through unchanged, "manager"/"helper"/"util" classes holding a single function, configuration objects with one possible value.

**Confirm:** check why it exists before removing it: a seam for tests (mocks), a plugin or extension point, a boundary between packages or teams, a framework requirement (service providers, DI containers), a deliberate anti-corruption layer. If it exists for one of those reasons, it is not needless.

**Traps:** a new shared module placed in a folder that is loaded by name (`require("./exporters/" + format)`, plugin dirs, route dirs) becomes a new reachable name; put shared code outside such folders. Inlining a widely used wrapper produces a wide diff; keep such a batch small, or skip it if it touches more files than the net lines it saves.

## 5. Verbose constructs

**Find:** manual loops that build what a `map`/`filter`/comprehension expresses directly, repeated null checks the language can express with optional chaining, `if (x) return true; else return false;`, state that can be derived instead of stored and synchronized (for UI state, see section 7 and the UI section of `traps.md`), redundant type annotations where inference is the house style, re-declared defaults equal to the library defaults.

**Confirm:** behavior on empty, null, and error inputs stays the same; evaluation order and short-circuiting stay the same when they matter (side effects, exceptions).

**Traps:** this is where code golf creeps in. Change only where the result is clearer to read, not merely shorter. Newer syntax (`??`, `?.`, `match`, walrus) can raise the minimum runtime: a library with no declared `engines`/`python_requires` may have consumers on old versions, so stay within the syntax the code already uses.

## 6. Configuration and data duplication

**Find:** the same constant, list, mapping or magic number defined in several places; copied config blocks; translation strings duplicated under several keys.

**Confirm:** every place really means the same thing (a 30-second timeout in two places may be two independent decisions).

**Traps:** values duplicated across a client and a server, or across services, may be duplicated because they deploy separately. Consolidating them may create a coupling the user does not want.

## 7. Frontend and UI performance (when UI code is in scope)

**Fix** (rendered output, side effects and every painted state stay identical; measure before and after and keep only real wins; check the UI section of `traps.md` first):

- Independent data reads made one after another, run in parallel, only when loading states, render order, error handling and cancellation stay the same, including a failed first read that used to stop the second.
- Repeated render work: O(n²) lookups or multi-pass chains over render data; pure derived values recomputed on unchanged inputs, memoized per component instance or request (never a module-level cache shared across server-rendered requests), keyed on inputs nothing mutates in place.
- State mirrored from inputs (props, parent state) by an effect, lifecycle hook or watcher, derived during render instead, only when nothing else writes that state, the derivation is pure and safe during server rendering, and no painted frame, transition, focus or live-region announcement changes.
- Updates caused by object or function values recreated on every update and passed to children that skip equal inputs, or shared through a broad context, provider or store.
- Layout thrashing: geometry reads interleaved with style writes in a loop, batched as reads then writes, only when no write affects a later read and no read deliberately forces a reflow.

**Report under Findings only** (they change the DOM, network timing, data freshness or visual transitions):

- Missing reserved sizes, skeletons or loading boundaries that cause pop-in or layout shift.
- Long lists without virtualization or pagination; heavy main-thread work that needs a worker, debouncing, throttling or deferred updates; missing visual transitions.
- Missing code splitting or lazy loading (routes, heavy widgets, images, fonts); client-side caching, request deduplication or optimistic updates.
- Any fix above skipped because it would change an intermediate state or loading order.

Language-specific ways a "same" rewrite changes behavior: `traps.md`.

## Usually out of bounds

Leave these alone unless the user includes them explicitly:

- Generated code (anything with a "do not edit" header, build output, ORM-generated models, protobuf stubs).
- Vendored third-party code.
- Database migrations that have already run anywhere: edit history, not just code.
- Public API surface: exported package names and signatures, HTTP endpoints and payloads, CLI flags, config file keys, environment variables, event names.
- User-visible text and its translations, error messages and error codes.
- Security-sensitive code (authentication, authorization, crypto, input sanitization), where a "simplification" is often a vulnerability.

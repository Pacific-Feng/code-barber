# Traps: changes that look equivalent but are not

Read General, then only the sections for the languages and layers in scope. Workers and auditors check their diff against the same sections.

## General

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

## JavaScript / TypeScript

`||` vs `??`; `for` vs `map`/`reduce`/`forEach` on holes, non-arrays, early `return`/`break` and `await`; `await` in a loop vs `Promise.all` (side-effect order, first-error behavior); `==`; prototype keys (`__proto__`, `constructor`) in plain-object lookups; `toLocaleString` and `Intl` rounding; `this` binding when a method becomes a function; object key order in `JSON.stringify` when objects are built differently; `export *` and barrel files other packages import through.

## Python

Imports kept for their side effects (decorator registration); `__all__`; entry points; `getattr`/`importlib` lookups; exception types callers catch; dict key order in output; mutable default arguments callers rely on; `__doc__` read by argparse or click; generators vs lists (laziness, single pass).

## PHP / Laravel

Magic methods (`__call`, `__get`); variable variables and string callables; `include` sharing the caller's local variables and resolving paths against the working directory; `==` vs `===`; `empty("0")`; a copy missing `htmlspecialchars`. Laravel: bulk `update()`/`insert()`/`upsert()` skip model events, observers, casts, mutators and timestamps; `Collection::filter()` keeps keys, so JSON turns an array into an object unless `values()` follows; accessors and `$appends` in serialization; `response()->json` flags and key order; route and job class names stored in the database or queue; `DB::transaction` boundaries.

## Shell / Make

`local x=$(cmd)` and `||` hiding exit codes from `set -e`; unquoted expansions; `cmd | while read` losing variables to a subshell; `IFS= read -r`; stdout vs stderr; meaningful exit codes; Make `=` vs `:=`; tabs.

## CSS

Merged selectors changing specificity; moved rules changing cascade order; shorthands resetting longhands (`background`, `font`, `margin`); `:hover`/`:focus-visible` rules only some copies had; media queries that only one copy sat inside.

## UI components

A merged component keeping state that separate components reset (React `key`, component type, conditional render position); conditional class names; aria attributes only one copy had; live regions that must exist before they announce; tab order from DOM order; event handlers that stopped propagation in one copy only.

UI speed changes:

- **Parallel reads:** the final screen can match while loading states, arrival order, which error wins, cancellation on input change, and a failed first read that used to skip the second all change. Prove each stays the same, or leave it and report it.
- **Derived instead of synced state:** an effect or watcher that runs after paint first shows the old value for a frame, which may also start a transition, move focus or update a live region; deriving the value removes that frame, a visible change, unless the sync ran before paint or both frames render the same. Never derive state the user can also edit locally, and keep the derivation pure: it may run during server rendering and twice in development strict modes.
- **Stabilized objects and functions:** effects, watchers and subscriptions that list the value as a dependency must still run the same number of times with the same results; pure memoized or computed values only need the same result (running less is the goal). Skipping a child's update is safe only when the child reads nothing mutable outside its inputs and nothing counts its renders (analytics, focus sync, tests); a stabilized callback must not capture stale values, and nothing may mutate a stabilized object.
- **Batched layout reads:** moving a read before a write returns a different size when that write affects the read, directly or through ancestors, siblings, text wrapping or scrollbars, and breaks reads that deliberately force a reflow to start a CSS transition.
- **Memoization under server rendering:** a module-level cache is shared by every request and can leak one user's data into another's page.

## i18n

Static translation keys made dynamic (extractors drop them); sentences split into fragments (word order differs by locale); plural and interpolation rules that differ by key.

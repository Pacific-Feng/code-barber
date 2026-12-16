# Consolidation candidates: what to look for and how to confirm it is safe

Each kind below lists how to find it, how to confirm it, and the traps. Ranked roughly from usually safest to usually riskiest.

## 1. Dead code

**Find:** unused exports, functions, classes, components, files, CSS classes, feature flags that are always on or off, config keys nothing reads, dependencies nothing imports. Tools help: `knip`/`ts-prune` (TS), `vulture` (Python), `deadcode`/`staticcheck` (Go), `cargo udeps`/compiler warnings (Rust), IDE "find usages".

**Confirm:** search the whole repo for the name, **including string forms**: dynamic imports, reflection, routes/config that name classes by string, templates, dependency-injection containers, serialization by field name, test fixtures, scripts outside the main source tree, and other repos if this is a library. Check whether it is a public entry point of a package (exported from the index, documented, listed in `exports`).

**Traps:** framework conventions call code by name without an import (Laravel controllers and commands from route and scheduler files, Next.js route files, Django signals, Rails callbacks, pytest fixtures, migrations). Translation keys built at runtime (`t('type_' + kind)`). Code kept for a scheduled job or rollback. When in doubt, leave it and list it under "left alone on purpose".

## 2. Duplicated logic

**Find:** the same block in several places (copy-pasted helpers, repeated validation, repeated query building, the same formatting code in several components). Look for near-duplicates too: same structure, different names. `jscpd`, `pmd cpd` and `simian` find clones across languages.

**Confirm:** diff the copies side by side. Consolidate only the part that is truly identical in behavior, including edge cases: null handling, rounding, locale, time zone, error messages, ordering, side effects. If copies differ, either keep the difference as a parameter (only if the call sites stay readable) or leave them apart.

**Traps:** two copies that look the same but are meant to evolve separately (for example a public API response and an internal one). Duplicates in tests are often deliberate: each test should read on its own.

## 3. Hand-rolled versions of what is already available

**Find:** custom helpers that re-implement something in the language's standard library, the framework, or a dependency the project already has (deep clone, debounce, date formatting, query string building, array chunking, retry loops, path joining, UUIDs). Also local re-implementations of a utility that exists elsewhere in the same repo.

**Confirm:** compare semantics exactly, not by name. `Array.prototype.flat` vs a custom flatten with depth; `Intl.NumberFormat` vs manual thousands separators (locale!); `str.title()` vs a custom capitalizer (apostrophes!). Write a quick characterization check over representative inputs, including the odd ones.

**Traps:** do not add a new dependency to save lines unless the user agrees; that is a different trade.

## 4. Needless indirection

**Find:** wrappers that only forward their arguments, interfaces or abstract classes with one implementation and no test double, factories that build one thing, layers that pass data through unchanged, "manager"/"helper"/"util" classes holding a single function, configuration objects with one possible value.

**Confirm:** check why it exists before removing it: a seam for tests (mocks), a plugin or extension point, a boundary between packages or teams, a framework requirement (service providers, DI containers), a deliberate anti-corruption layer. If it exists for one of those reasons, it is not needless.

**Traps:** a new shared module placed in a folder that is loaded by name (`require("./exporters/" + format)`, plugin dirs, route dirs) becomes a new reachable name; put shared code outside such folders. Inlining a widely used wrapper produces a wide diff; keep such a batch small, or skip it if the gain is a few lines.

## 5. Verbose constructs

**Find:** manual loops that build what a `map`/`filter`/comprehension expresses directly, repeated null checks the language can express with optional chaining, `if (x) return true; else return false;`, state that can be derived instead of stored and synchronized, redundant type annotations where inference is the house style, re-declared defaults equal to the library defaults.

**Confirm:** behavior on empty, null, and error inputs stays the same; evaluation order and short-circuiting stay the same when they matter (side effects, exceptions).

**Traps:** this is where code golf creeps in. Change only where the result is clearer to read, not merely shorter. Newer syntax (`??`, `?.`, `match`, walrus) can raise the minimum runtime: a library with no declared `engines`/`python_requires` may have consumers on old versions, so stay within the syntax the code already uses.

## 6. Configuration and data duplication

**Find:** the same constant, list, mapping or magic number defined in several places; copied config blocks; translation strings duplicated under several keys.

**Confirm:** every place really means the same thing (a 30-second timeout in two places may be two independent decisions).

**Traps:** values duplicated across a client and a server, or across services, may be duplicated because they deploy separately. Consolidating them may create a coupling the user does not want.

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

## Usually out of bounds

Leave these alone unless the user includes them explicitly:

- Generated code (anything with a "do not edit" header, build output, ORM-generated models, protobuf stubs).
- Vendored third-party code.
- Database migrations that have already run anywhere: edit history, not just code.
- Public API surface: exported package names and signatures, HTTP endpoints and payloads, CLI flags, config file keys, environment variables, event names.
- User-visible text and its translations, error messages and error codes.
- Security-sensitive code (authentication, authorization, crypto, input sanitization), where a "simplification" is often a vulnerability.

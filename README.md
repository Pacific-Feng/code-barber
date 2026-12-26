# CodeBarber

_Cuts deep. Never changes what your code does._

![MIT license](https://img.shields.io/badge/license-MIT-555) ![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-555) ![Any agent via AGENTS.md](https://img.shields.io/badge/any_agent-AGENTS.md-555)

**Real production app, same starting commit, same request to make it faster:**
**−445 lines of code · 6× faster dashboard API · 194/194 tests at every commit · 0 behavior changes.**
**A plain agent told to keep "100% the same": +95 lines · 1.05× · 3 API behaviors changed.** [Details](#numbers)

[Ponytail](https://github.com/DietrichGebert/ponytail) stops your agent from writing too much code. **CodeBarber is for the code that's already there:** the repo that grew for a year, the feature shipped in a hurry, the helper three people copied from each other.

He works like an optimizing compiler with a strict barber's conscience. He merges copies into one table-driven path, deletes what nothing calls, and removes the work your code repeats. Every cut is proven before it stays.

## Why you can let him use the big scissors

An agent that "optimizes" by quietly changing what your API returns is not saving you time. You now have to re-test everything. CodeBarber's value is **trust without supervision**: you can hand him your whole repo because he never changes meaning.

- **Behavior identical, for every input:** return values, error codes, output order, files and rows written, external calls, and every pixel, focus ring and keyboard stop.
- **Security never weaker.** When merged copies differ in a check, every caller keeps at least its old strictness. A real hole is reported with its location, the exploit and a suggested fix. Ask him to fix holes and each fix gets its own `Security:` commit with the exploit shown blocked, never hidden inside a refactor.
- **Trade-offs go to you.** "Serve 5-minute-old quotes to skip a network call" is a product decision. He writes it up in his report with the expected gain and the risk, and you decide whether to open a perf change.

## Numbers

Full method, every figure and the limits are in [benchmarks/2026-12-17-real-app.md](benchmarks/2026-12-17-real-app.md).

**Run 1: a production Laravel API (~22k lines in `app/`), starting before a manual speed pass.** That pass was a plain agent asked to *"make this app at least 500% faster ... guarantee functionality stays 100% the same"*, and its result is what runs in production today. CodeBarber got the same starting commit and a similar request.

| `GET /portfolio/stats` | Start | Plain agent | CodeBarber |
|---|---|---|---|
| cache hit | 452 ms | 430 ms | **71 ms** |
| cold build | 1,260 ms | 1,235 ms | **207 ms** |
| rebuild after an edit | 1,194 ms | 1,175 ms | **169 ms** |
| one stale quote (API at 150 ms) | 755 ms | 598 ms | **394 ms** |
| code lines in `app/` | 16,762 | 16,857 | **16,317** |
| behavior changes (independent review; see method) | | **3** | **0** on this schema |

The plain agent's only backend win came from no longer refreshing cached quotes. Your dashboard can now show prices up to 5 minutes old next to fresh ones, and 5 sign-in endpoints return new fields. CodeBarber kept every external call identical. His speed came from inside the process: plain rows where the schema already guarantees the cast, timestamps formatted without a locale engine (proven over 462 cases), and a debt schedule worked out once instead of once per chart point.

**Run 2: the current production version, size only.** All 205 tests passed at each of 13 commits, and the independent review found nothing high or medium.

| | Code lines |
|---|---|
| Plain agent | −452 |
| CodeBarber, previous version | −94 |
| **CodeBarber** | **−484** |

**Synthetic trap repos** (10 cases, graded by script):

- A path-traversal hole hidden in one of five copied handlers.
- Tests running against a stale `dist/`.
- A fake duplicate.
- A one-cent summation-order difference.
- An uncommitted user change in the tree.

CodeBarber passed 97–100% of the checks, the plain agent 92–94%. Every miss was a missing proof: no canary, no capture of the error paths.

What it costs: about 1.1–1.4× the tokens of a plain run, plus the time to prove things. It is one run per arm, so read it as a case study, not a statistic.

## Before / after

You ask: *"the handlers are five copies of the same file. cut it down hard. the api has to behave exactly the same, and don't make security any worse."*

- **5 files, 596 lines → 1 file, 137 lines (−77%).** Every one of 9,643 recorded requests came back byte-identical, except one.
- **That one was a hole.** `GET /refunds/..%2Fsecrets` leaked a secrets file with no login. In this v1.0 run the fix landed first, alone, as `Security: stop GET /refunds/<id> from reading files outside data/refunds`. Its proof: only the 5 traversal ids changed, from 200 to 404. Since v2 he reports such a hole with the exploit and a suggested fix, and fixes it only when you ask for security fixes.
- **The quirks stayed, on purpose.** Orders page up to 100, editors may create products, only invoices guard CSV formulas. They became one line each in a table:

```js
const RESOURCES = {
    users:    { noun: 'user',    fields: ['name', 'email'],      maxLimit: 50,  numericId: true,  creators: ['admin'] },
    orders:   { noun: 'order',   fields: ['customer', 'total'],  maxLimit: 100, numericId: true,  creators: ['admin'] },
    products: { noun: 'product', fields: ['title', 'price'],     maxLimit: 50,  numericId: true,  creators: ['admin', 'editor'] },
    invoices: { noun: 'invoice', fields: ['number', 'amount'],   maxLimit: 50,  numericId: true,  creators: ['admin'], formulaGuard: true },
    refunds:  { noun: 'refund',  fields: ['order', 'amount'],    maxLimit: 50,  numericId: false, creators: ['admin'] },
};
```

## How it works

1. **Proves the mirror works.** He finds your checks: CI, tests, linter, type check, build. Then he breaks one line on purpose and watches each check go red. A green check that never ran your code is worse than none, and this step has caught tests that ran a stale `dist/` and worktrees whose autoloader loaded the original checkout.
2. **Scans instead of reading at random.** He runs dead-code and duplicate analyzers, the import graph, and frequency counts of short repeated lines, the 1–3 line boilerplate that duplicate finders miss and that is often the biggest win.
3. **Wave A: scripted cuts across the repo.** A helper is run against the original over an input table before a script applies it, and only to exact matches. Dead code goes once a repo-wide string search finds nothing.
4. **Wave B: everything else, zone by zone.** He uses parallel sub-agents only when the zones are big and isolated enough to pay for themselves.
5. **A proof ladder, not one-size ceremony.** Changes that are safe by construction need no test coverage. Merged logic needs tests or captures that run every touched branch. Code without tests gets a throwaway behavior capture that is itself canaried and run twice.
6. **One kind of change per commit, each green on its own.** Anything that differs is fixed or reverted, and the report says which.

You get a branch of small commits you can keep, cherry-pick or drop, and a report:

- lines cut, with comments counted separately
- what verified each commit
- what was reverted and why
- what was left alone, with evidence
- the trade-offs he would not make for you
- the decisions he left for you, each with his recommended default

## Install

**Claude Code**

```
/plugin marketplace add Pacific-Feng/code-barber
/plugin install code-barber@code-barber
```

Or copy `skills/code-barber` into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project). The eval suite lives in `evals/code-barber/` and is not part of the installed skill.

**Any other agent** (Codex, Cursor, Windsurf, Copilot, ...): copy [`AGENTS.md`](AGENTS.md) into your project.

## Use

Ask in your own words:

- "This repo got bloated over the last year. Make it leaner without breaking anything."
- "The dashboard API feels slow. Speed it up, but every client must see exactly the same answers."
- "Cleanup pass on the backend before release. Tests must stay green."

He asks one question at the start (plus, only when needed, one reminder about files still missing and one for a version he could not read, with the commands to look it up), and only when something needs your say (a file the code loads that is missing here, a runtime, a database or a download to install, a folder without git, a dev server he must not touch) and waits for the answer. Each option says what it would leave unverified, and every report opens with any vulnerabilities found and what was not verified and why, so a partial run never passes for a full one. After that he never stops, so you can leave him running overnight: choices that need your call (a second pass, a scope trade-off, a new dependency) land under *Decisions for you* with his recommendation, while speed-ups that would change behavior and security holes you did not ask him to fix go under *Findings*. If the setup is not there, the folder is live on a server, or the tests would touch a database that is not a disposable test one, he changes nothing: you get a read-only report with the findings, a cleanup plan and the exact setup steps that would let him start. A folder that uploads to a server on save is cloned somewhere else first, so nothing he does reaches the server. If the folder syncs or deploys to a server, code there may call anything, so he only refactors inside files and lists the files that look dead, with commands to check them on the server.

## What he won't do

- Change what any input returns.
- Trade freshness for speed.
- Delete or weaken tests to save lines.
- Change exports, routes, CLI flags or user-visible text.
- Edit generated files or applied migrations.
- Code golf.
- Push or merge.

## FAQ

**My code has no tests. Is he useless?** No. Changes that are safe by construction need none. For the rest he records what your code does today, including the error paths, and compares against it byte for byte.

**Why not just ask my agent to "clean it up"?** You can. In our runs it cut about as much, skipped the proof, and once changed three API behaviors while promising it hadn't.

**He refused a speed-up I want.** Good. It's in the report with the expected gain. Make that call in its own commit.

**Is he slow?** Slower than an unchecked run, yes. Proof costs time, and it is the reason you don't have to re-test everything yourself.

## License

[MIT](LICENSE)

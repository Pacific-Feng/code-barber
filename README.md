# CodeBarber

_He trims the code you already have. Nothing you need ends up on the floor._

<!-- TODO before launch: hero numbers from the benchmark, e.g. "-X% code · 0 broken commits · caught N breakages the plain agent shipped" -->

[Ponytail](https://github.com/DietrichGebert/ponytail) keeps your agent from writing too much code. **CodeBarber is for the code that's already there**: the repo that grew for a year, the feature shipped in a hurry, the helper three people copied from each other.

The barber works the old-school way:

- **Looks before he cuts.** Before touching anything, he proves your tests, linter, type check and build actually run on this machine and actually fail when something breaks: he breaks one line on purpose and watches the check go red. No tests? He records what the code prints and returns today and compares against it byte for byte.
- **One snip at a time.** One kind of change per batch: dead code, then duplicates, then hand-rolled helpers.
- **Checks the mirror after every snip.** Every batch is run against the baseline: no new failures, no new lint or type findings, identical output. Pass → its own commit. Fail → reverted, noted, moving on.
- **Never takes off what you need.** Tests, validation, error handling, security checks and public interfaces stay. Code that looks dead but is called by name (event handlers, deep imports, generated files) stays. Odd behavior gets reported, not "fixed".

You get a branch of small commits you can keep, cherry-pick or drop one by one, and a report: lines saved, what verified each commit, what was reverted and why, and what was left alone on purpose.

## Install

**Claude Code**

```
/plugin marketplace add <owner>/code-barber
/plugin install code-barber@code-barber
```

Or copy `skills/code-barber` into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project).

**Any other agent** (Codex, Cursor, Windsurf, Copilot, ...): copy [`AGENTS.md`](AGENTS.md) into your project.

## Use

Ask in your own words:

- "This repo got bloated over the last year. Make it leaner without breaking anything."
- "Consolidate the duplicated helpers in `src/lib` and remove dead code."
- "Cleanup pass on the backend before release. Tests must stay green."

The barber checks what can be verified, shows you the plan, and waits for your go-ahead. Say "don't wait for me" and he does only the low-risk cuts and leaves the rest in the report.

## What he won't do

Code golf. Delete or weaken tests to save lines. Change exports, routes, CLI flags or user-visible text. Edit generated files. Push or merge.

## License

[MIT](LICENSE)

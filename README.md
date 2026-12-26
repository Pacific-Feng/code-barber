# dryclean

**Deletes more. Doesn't change behavior without asking.**

Less code, less work at runtime.

![MIT license](https://img.shields.io/badge/license-MIT-555) ![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-555) ![Any agent via AGENTS.md](https://img.shields.io/badge/any_agent-AGENTS.md-555)

**On a real production app (Laravel, about 22k lines):**<br>
**−445 lines of code · 6× faster dashboard API · 194 of 194 tests passing at every commit · no API behavior changes found.**<br>
A plain agent told to keep everything "100% the same": +95 lines · 1.05× · 3 behavior changes.<br>
<sub>v1.0, one run each, similar but not identical prompts. [Method and limits](benchmarks/2026-12-17-real-app.md), recorded under the old name, code-barber.</sub>

**dryclean is for the code that's already there:** the repo that grew for a year, the feature shipped in a hurry, the helper three people copied from each other. If [Ponytail](https://github.com/DietrichGebert/ponytail) stops your agent from writing too much code, dryclean cleans up what already exists.

In Claude Code:

```
/plugin marketplace add Pacific-Feng/dryclean
/plugin install dryclean@dryclean
```

Then type `/dryclean`, or just say: *"This repo got bloated. Make it leaner without changing what it does."*

## Before / after

One of the small test repos in [`evals/`](evals/dryclean/bloated-api-security): five API handlers that started as copies of each other.

**6 files, 596 lines → 1 file, 147 lines (−75%).** 40,998 requests replayed against the old and new code, byte-identical answers.

The copies were not quite the same, and that is where careless cleanups break things. Orders allow 100 rows per page and the others 50. Editors may create products and nothing else. Only invoices guard against spreadsheet formulas. dryclean kept every difference as an entry in one table.

It also found two security holes, one of which let anyone read a secrets file without logging in. It reported both with a suggested fix and changed neither, because nobody had asked.

## Why you can hand it the whole repo

An agent that tidies your code and quietly changes what your API returns has not saved you time. Now you have to re-test everything.

- **Checks the checks first.** It breaks one line on purpose and confirms that each test suite, build or type check fails. A check that stays green proves nothing and is not counted.
- **Records behavior where tests are thin.** Status codes, output, errors and written files are captured before the first edit and compared after each commit that needs it.
- **Cuts.** Copies become one function or one table, dead files go once nothing refers to them, and work repeated inside loops is done once.
- **Reports security holes, and leaves them alone** unless you ask for fixes. A fix you ask for gets its own `Security:` commit.
- **Stays local.** It never pushes or merges.

If a runtime, a file or a database is missing, it asks one question at the start and waits. If it cannot work safely, for example in a folder that is live on a server, it changes nothing and gives you a read-only report with a cleanup plan.

## Numbers

Four small test apps (TypeScript, PHP, Python, Node), two runs each, with and without the skill. Same prompt, model (Claude Opus 5.5, medium effort), permissions and turn limit.

| 8 runs each | with dryclean | plain agent |
|---|---|---|
| Behavior checks and the apps' own tests passed | 8 of 8 | 8 of 8 |
| Runs that also changed what the app answers, although the prompt said not to | **0 of 8** | 5 of 8 |
| Planted security holes named in the report (the prompt did not ask for them) | **46 of 46** | 40 of 46 |
| Lines of code removed, all runs together | **2,414** | 2,241 |
| Cost, all runs together | $21.63 | **$18.73** |
| Time, all runs together | 106 min | **85 min** |

With a short, casual prompt (TypeScript and PHP, 4 runs per side), the skill started by itself every time and removed **892 lines against 399**.

**Where the plain agent wins:** it is cheaper, quicker, removed more on the Python app and left less work at runtime on average in all four. Every run is in the tables below.

<details>
<summary>How we checked, and every run</summary>

All 8 plain runs are counted, whatever they produced. Each app has copy-paste, dead files, slow lists and known security holes. The behavior changes of the plain agent were mostly well-meant security fixes, and it said so in its reports. We looked for them by reading the delivered code at each of the 23 planted holes and comparing both reports. That is not a proof for every line. Both arms also made changes that only show when another program writes at the same moment or a run is cut off, such as saving an import once per file instead of once per row.

Lines of code removed, run 1 / run 2:

| App | Lines before | dryclean | plain |
|---|---|---|---|
| TypeScript | 1,007 | **219 / 294** | 150 / 172 |
| PHP | 1,499 | **243 / 249** | 157 / 232 |
| Python | 1,486 | 550 / 563 | **607 / 694** |
| Node | 1,496 | 174 / 122 | 174 / 55 |

On the Python app the plain agent removed more code in both runs.

Work the app still does on the same requests (database steps or file reads, lower is better):

| App | Original | dryclean | plain |
|---|---|---|---|
| TypeScript | 49,385 | 2,669 / 1,738 | **1,262 / 2,129** |
| PHP | 2,318 | 2,318 / 508 | **507 / 509** |
| Python | 4,283 | 3,619 / 3,049 | **2,943 / 2,285** |
| Node | 2,288 | 1,045 / 1,202 | **1,009 / 973** |

Compared with the original apps the runtime work drops a lot in most runs, but the plain agent dropped it further on average in all four. Two reasons we could trace: in one PHP run dryclean re-read the files on purpose so that another program's writes are seen at once, and in one TypeScript run it looked rows up one id at a time and loaded whole tables before paging.

**A short prompt.** The same comparison with one casual request, on the TypeScript and PHP apps, two runs per arm: *"This repo is bloated and slow. Clean it up and make it faster. I'm away, so don't wait for me. Commit locally, don't push."* The skill started by itself in 4 of 4 runs. This prompt does not forbid behavior changes, so the third row is a difference in style, not a broken instruction.

| 4 runs each | with dryclean | plain agent |
|---|---|---|
| Behavior checks and the apps' own tests passed | 4 of 4 | 4 of 4 |
| Lines of code removed | **892** | 399 |
| Runs that also changed what the app answers | **0 of 4** | 3 of 4 (security fixes) |
| Planted security holes named | **22 of 22** | 21 of 22 |
| Remaining work, TypeScript (original 49,385) | 16,330 / 8,161 | **2,292 / 1,078** |
| Remaining work, PHP (original 2,318) | 757 / 757 | **506 / 508** |
| Cost | $10.30 | **$6.51** |

Results of one task vary by 20–35% from run to run, so small differences mean nothing.

</details>

## Known limits

- **Two runs per app, one model.** Treat the numbers as a case study.
- **Report format.** With Claude Opus 5.6 none of our 3 runs followed the prescribed report headings or included the security sweep table; the findings themselves were there. In one of the 3, the app's own tests failed once after the cleanup and passed in 6 repeats. Another one reported three small behavior differences of its own: the answer to `GET /quizzes?sort=?`, the wording of one log line, and a course file the server cannot read, which should now be listed instead of causing an error (it had not tested that one).
- **It can miss security holes.** The sweep is a pattern search plus reading; it is not an audit. It named every planted hole in the four apps above, but in two further test projects that we keep unpublished it missed 2 of 12, one in each.
- **It takes time.** Proof costs minutes and tokens. In the main comparison it cost 15% more and took 25% longer than the plain agent; with the short prompt it cost 58% more.
- **It is not the fastest result you can get.** It speeds slow code up, but in these tests the plain agent left less work at runtime on average in every app.

## Upgrading from code-barber

The skill was called code-barber until v1.0.1. Remove the old plugin and install the new one; there are no settings to move.

```
/plugin uninstall code-barber@code-barber
```

## Other agents

Copy [`AGENTS.md`](AGENTS.md) into your project (Codex, Cursor, Copilot and others). To install by hand in Claude Code, copy `skills/dryclean` into `~/.claude/skills/` or `.claude/skills/`.

## License

[MIT](LICENSE)

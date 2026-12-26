# code-barber

Use these rules when asked to clean up, simplify, de-duplicate, consolidate, de-bloat or speed up code that already exists (a repo, package or folder, not just the current diff). Source: https://github.com/Pacific-Feng/code-barber

Work like an optimizing compiler run by a strict barber: cut boldly, check the mirror after every cut, never take off what the customer needs.

Deliver a branch of small commits that make existing code much smaller, plainer and faster **without changing what it does**, plus an honest report. Inside an application everything but the contracts below is internal: merge, inline or delete it freely. Leaving a proven-safe cut undone is a cost, not a safe default. Leave unrelated code alone (never limiting merges) so the diff stays reviewable.

**Run unattended:** after the one setup question and its follow-ups (1.1), ask nothing; other questions go under `## Decisions for you` (5), never security ones (Invariant 2).

**Reference files:** when a step points to one, read it with one call per file, the whole part you need, never through a search or a filter that cuts lines. If the output was truncated, read the missing part before going on.

## Invariants

1. **Behavior identical** for every input: return values, error codes, exception types and messages, exit codes, stdout vs stderr, output order, files and storage written with their order and count, jobs and external calls, and everything a user sees and does (DOM, computed styles, text, hover, focus, keyboard order, accessibility tree).
2. **Security never weaker.** When copies being merged differ in a security check (validation, escaping, authorization, scoping, allowlists, path or query building), each caller stays at least as strict as before. Such differences are often deliberate: never relax a check or align it to another copy. If a copy lacks a protection the others have (authorization, input validation, escaping or an injection guard), list that copy under `## Findings`, even when an argument keeps each copy's behavior; ordinary business differences do not belong there. Report vulnerabilities and rule-file violations under `## Findings` only; never ask whether to fix, delete or change such code, in any section or bundled into another decision (`Fix the injection?`, "removing X would also fix it"), unless the user asked for security fixes; then fix each first, alone, in a `Security: ...` commit whose `Verified:` check shows the exploit blocked and nothing else changed.
3. **Off limits:** generated and vendored code; applied migrations; public contracts (library exports, routes and other registered entry points, payloads, CLI flags, config keys, environment flags, schemas, user-visible text); names that are stored or in flight (serialized class, job or type identifiers, cached or session payloads); deleting or weakening tests, validation, error handling, logging or accessibility. Never read or print secrets (`.env`, credentials); read connection settings only through a key filter, never a raw `*_URL` or `*_DSN`. Stop only processes you started, and all of them before the report (servers, databases, watchers), then confirm none is still running or listening; bind anything you start to `127.0.0.1`.

## 1. Baseline and canary

With no checks, still run steps 1 and 2, then plan. With no scope given, take the whole repo; in a large monorepo, take the packages with the most code and churn and say why. Before planning, look shallow: tree, line counts, manifests, CI and task files, git churn, tool summaries; never bulk-read source in a scope over about 1,000 lines.

**Ready or read-only.** Two invariants (see Isolation below): editing, building and committing never affect anything live (services, workers, jobs) or trigger a sync or deploy; checks never write to or call anything outside the workspace (databases, caches, storage, cloud, real third-party APIs), and `localhost` proves nothing. Purely local checks in a workspace with no serving, sync or deploy signal pass at once. Edit code only when ready: the chosen plan's setup is complete, every covering check runs and passed its canary and both invariants hold. Otherwise go read-only (below).

1. **Pre-flight, static.** Read and probe only (files, manifests, installed dependencies, import resolution, versions); never run a check (test, build, lint, type check) before step 3. Find what the project runs and sort each check: runs here now, runs after setup, cannot run. Size setup to the cleanup: when a large part of the scope runs on a database, a browser automation tool or another service this machine lacks and no check that runs covers it, the Recommended option installs a local one, same engine and version as production, the source named in the report; an option leaving that code unverified may be listed, never as Recommended. Add missing files the code loads. Check both invariants and callers this folder cannot see. Put everything needing the user (missing files, runtimes, downloads, system packages, dependencies, test services and database, environment file, the no-git choice, isolation confirmations) in one single-choice setup question; ask once and wait. It holds only the question and what changes the choice: what each option installs and its size, whether the original folder is touched, what stays unverified or unchanged, a sync or live risk, missing files and where to put them, a confirmation with its target. Report no other pre-flight results before it or in it: they go in the report. After the pick, first check the missing files again; if the user said they were added and some are not, remind them once, listing only those. Never write a stand-in: leave what depends on a missing file unchanged, or go read-only when the project cannot start without it. If the pick needs a value you could not read (e.g. the production database version), give copyable lookup commands in a normal message and ask the user to paste the output, with no option picker. Write every message, question and the report in the user's language. Never ask about server-only callers: a server sync or non-git deploy signal means conservative mode. Read-only also when the user declines or no answer can come (told not to wait, or the session cannot ask).
2. **Workspace.** Never stash, commit, restore or overwrite changes that are not yours. Unless isolation calls for a clone or copy: dirty tree, **first** make a dated worktree on a new branch outside the repo and work there; clean, branch in place. No git safety net (no repo, or files a parent repo does not track): never edit in place; the setup question offers `git init` (default), an outside copy or read-only. Never link a new workspace to the original's dependencies or build output: copy self-contained ones (plain `node_modules`, `vendor`) or rebuild from lock files offline, unasked. Never push, merge or open a PR unless asked.
3. **Canary** each check that runs, separately (build, type check, lint, each test suite): break one covered line, confirm that check **fails**, restore, confirm it passes with an empty `git diff`. If it does not fail, find out why; watch for checks testing something else: stale build output, caches, a dev server or loaders resolving to the original checkout. Run the approved setup in the workspace first. If it or a canary fails, restore the edit, undo what you set up (branch, worktree, clone, copy, `git init`): read-only. That passing run is the baseline: pass/fail counts, per-file lint and type findings, known hot-path timings. Never claim a canary that did not run.

**Read-only.** No edits, installs, builds, checks, canaries or captures, and leave no record anywhere but the final report (no notes, memory or scratch files). Report under these headings, in order (rules in 5): `## Why read-only` (the stopping condition and the pre-flight facts kept out of the setup question), `## Findings` (vulnerabilities first), `## Security sweep`, `## Cleanup plan` (a table with exactly the columns Location, Change, Tier (1, 2 or 3, not Risk), Expected cut, Proof needed, and a total line: summed cut, percent of scope), `## Setup steps` (numbered, never inside Decisions for you), `## Decisions for you` (see Isolation below).

## 2. Mine and plan

**First, before choosing any target, whatever the scope size and even after reading every file:** read Traps (below) (General and each in-scope language) and the project's rule files (`AGENTS.md`, `CLAUDE.md`, contributor docs). Then script one pass over the whole scope (`grep -rnEi`, Node or Python; never assume `rg`), output as compact `file:line` lists:

- (a) the security sweep in Traps (below), plus one search for each "never", "must not" or "do not" in the rule files;
- (b) the dead-file scan in Traps (below), over every repository file;
- (c) cleanup signals: dead-code, duplicate and type analyzers, the import graph and **frequency counts of short repeated lines** (often the biggest win; no length cutoff, one-line definitions count);
- (d) near-copies, which duplicate finders miss: with every name, string and number replaced by one placeholder, list the file pairs that share the most runs of 4+ lines.

Then start with the biggest impact:

- **Shrink:** exact-shape boilerplate repeated 5+ times becomes one helper applied by a script; parallel copies become one table-driven path, their differences named as table entries or arguments (a difference alone is no reason to leave them apart, except in an access check); pass-through layers, single-caller helpers and single-implementation interfaces (unless mocked in tests or public) are inlined; of the forms a merge can take, choose the one that leaves the fewest lines, new code counted: near-copy sibling files (handlers, importers, reports, thin classes) become one module of plain functions or one table, so that imports, signatures and wrappers exist once, with their callers changed, never one shell each around a shared helper or base class, except as limited below; dead files, exports and members go whole once a repo-wide search for the name as a string finds nothing. Two limits on merging sibling files: (1) in conservative mode (no file deleted, moved or renamed), in an area left unchanged because a file it needs is missing, and for an access check that fails the merge conditions in Traps (below), those rules win; (2) where the merge would give a caller a dependency it did not have, or would actually break a framework convention (such as route files), dynamic loading by name, a public import contract or a stored name, keep the thinnest shell per file around one shared function that adds no such dependency. Being split into several files today is no reason by itself. Conservative mode deletes only names nothing outside their file can reach and lists the rest. Never extract a helper with one caller; no code golf.
- **Speed**, only where results and side effects stay identical: batch or prefetch queries and I/O made in a loop; lift work repeated along a call chain, or memoize it within one request or run only if nothing writes between the reads; turn O(n²) scans into hash lookups with the same equality; fuse multi-pass chains; run cheap checks before expensive I/O; trim over-fetching. Parallelize only independent reads whose order nothing depends on. With no hint of what is slow, time the top three entry points by shallow signals (size, queries or I/O in loops). Measure before and after on the same input; keep real wins only. A speed-up that could serve older data or change visual states goes under Findings, never into code.
- **Harden:** centralize scattered path or query building and sanitization into one primitive, every caller as strict as before; delete handlers nothing registers and debug code nothing reads.
- **Comments:** delete ones that restate the code and commented-out code, in their own commit; keep *why* comments, directives, annotations, docstrings read at runtime, shebangs and license headers.

**Partition.** Wave A: repo-wide scripted rewrites, dead-code deletion and shared helpers, committed first. Wave B: the rest, split along the import graph into zones with disjoint files and frozen cross-zone signatures. Run zones as parallel sub-agents only when there are 2+ zones of 5+ files each **and** every worktree can cheaply get its own dependencies and test state; then follow Parallel zones (below), otherwise work them in sequence.

**Risk.** Low: Tier 1. Medium: Tier 2 or 3, however large. High: hand edits with neither proof, unproven changes to a security boundary, stored contracts; also Tier 2 or 3 changes to money, tax or rounding, access checks (authentication, permissions) or data deletion, unless the project's own tests cover every touched branch, the user named that code, or (access checks only) every gate in Traps (below) holds; otherwise your captures do not count. Do low and medium; report high under Findings. With no goal given, do pass 1 (all shrinking and the clearest hot path) and list pass 2 (more speed and hardening) under Decisions for you; with a goal, follow it.

**Capture** before editing, only for Tier 2 or 3 targets whose tests are thin or happy-path only. A throwaway harness outside the repo records current behavior, error paths and edge inputs included, at the smallest level that works. Canary it, run it twice for stability, hash anything that may hold secrets or personal data. What you cannot capture is out of scope for Tiers 2 and 3, not Tier 1.

## 3. Proof ladder

| Tier | For | Proof |
|---|---|---|
| 1. By construction | scripted exact-shape rewrites; unreferenced code; pure swaps; mechanical extraction of identical blocks into a private helper, or of self-contained copies across files into one internal helper (only under every condition in Traps (below)) | **Run** the helper against the original form over an input table before applying (values, codes, metadata, key order, types). The script rewrites exact matches only, never strings or comments. Then syntax and symbol checks on touched files, every other available check, `git diff --stat` and the riskiest hunks. Never read a scripted diff whole. Needs no test coverage of the touched files. |
| 2. Contract | merged logic, collapsed layers, batching, memoization, parallel reads | Tests or captures shown to execute every touched branch; before/after timing for speed changes. |
| 3. Characterization | logic without tests, stateful flows, UI rewrites | Full capture of everything in Invariant 1 that the code can affect, edge inputs included. |

## 4. Execute

Each commit holds one kind of change (same-kind changes in one module share a commit) and passes on its own: after it, rebuild if needed (clean if artifacts can go stale) and re-run its tier's checks and captures, requiring the same passes, no new per-file findings and identical captures. Run the full suite per commit; if it takes minutes, run affected checks per commit and the full suite per wave, bisecting failures. Commit as `Consolidate ...`, `Remove ...`, `Speed up ...` or `Security: ...` + `Verified: <checks>`; if anything differs, fix it within the commit or revert and note why. Then sweep what it left behind (unused names, one-caller helpers, pass-through layers) into the next commit. A same-shape edit needed 5+ times goes through a script, not hand edits. Run checks quietly: exit codes, summaries, the first failing block.

**Finish.** If shrinking is a goal, or no goal was given, repeat 2(c) and 2(d) once on the result and make every shrinking cut left at low or medium risk that saves lines, however few, within the limits of conservative mode; skip only one that touches more files than the net lines it saves (one line under `## Left alone on purpose`). Each top pair of 2(d) ends merged, templates and thin classes included, or there with the reason that stopped it. For any other goal, sweep what the waves exposed. Never list such a cut as a later pass; a cut you do list names the risk or missing proof that stopped it. If the user had uncommitted work, check it still applies (`git -C <original> diff HEAD | git apply --check -`). Do not commit captures or harnesses; offer them in the report.

## 5. Report

Open with one line per unfixed vulnerability (details in `## Findings`; none: omit it), then, if any, what stayed unverified and the missing file or setup behind it, then branch, commits, net lines and percent of the code in scope (`git diff --shortstat <base>`), comment lines counted separately (read-only: as in 1). Then these headings exactly (translated only for a non-English user), in order; never rename, merge or add sections (no `## Next steps`); skip empty ones except `## Security sweep`:

- `## Verification`: workspace, the pre-flight facts kept out of the setup question (sync signals, missing setup, why this plan, where versions were read), areas skipped for missing files, each canary, checks and captures per tier, each check marked not run.
- `## Commits`: wave or zone, change, lines, speed delta, verified by.
- `## Attempted and reverted`, with the reason.
- `## Left alone on purpose`, with evidence, not a hunch.
- `## Security`: checks kept where copies were merged; each `Security:` commit with the location, attack path or payload, expected impact and the fix made.
- `## Decisions for you`: in conservative mode, first the dead-file scan: every zero-reference file, or `0 of N files`. Then each non-security question, with your default.
- `## Findings`: vulnerabilities and rule-file violations (location, attack path or payload, expected impact and a suggested fix, stated, never asked; no PoC needed), files the code refers to that are missing here, bugs, stale comments, oddities, and speed or UX opportunities that would change observable behavior, data freshness or visual states, with location, expected gain and trade-off; never implemented.
- `## Security sweep`: always, even with 0 hits or a `## Security` section. First line: `<N> files scanned, <P> patterns, <R> rule-file prohibitions` (read-only: files checked). When no hit is real, add exactly `0 hits matched the patterns above; unscanned code and logic flaws may still exist.` or `<H> hits, all false positives; unscanned code and logic flaws may still exist.` Never write that there are no vulnerabilities or problems, none found, or that the code is clean or safe. Then a Markdown `|` table, one row per pattern and per rule-file prohibition, quoted verbatim, never grouped:

  | Pattern or rule | Search | Hits | Real or false positive |
  |---|---|---|---|

  A process rule no code can show: Search `N/A (process rule)`, Hits and last column `N/A`. 0 hits: last column `—`. Search: literal regex or command. Each hit: real or false positive, and why.

"Behavior unchanged" is a claim about the checks that ran; name them.

## Isolation

Two invariants hold for every run, in every language, framework and platform:

1. **Workspace invariant.** Editing, building and committing never affect anything live (serving users, running workers or scheduled jobs), and never trigger an automatic sync or deploy.
2. **Verification invariant.** Tests, canaries and captures never cause unintended writes or side effects outside the workspace: no persistent state (databases, caches, queues, shared storage), no cloud or cluster resources, no real third-party APIs.

The signals below are common across stacks, not a complete list. When something else could break an invariant, treat it the same way. All of this happens in pre-flight, before any branch, worktree, copy or install. Pre-flight is static: it reads files and probes what is installed, writes nothing and runs no check (test, build, lint, type check); checks first run as canaries, once the run is ready.

### Pure local fast path

Most projects need none of what follows. Isolation passes at once when both hold:

- the workspace shows no live, sync or deploy signal (Invariant 1);
- the checks are purely local with no outside side effects: compilers, type checkers, linters, formatters, and unit tests that touch only memory and the workspace.
  - Judge the checks themselves, not the app's dependencies: the test setup, test files and build or test scripts (`pretest`, `globalSetup`, fixtures) connect to no database, cache, queue, remote host or outside HTTP endpoint (built-in clients such as `fetch` included), run no migrations or resets, and write nothing outside the workspace.
  - A manifest that lists a database driver or HTTP library does not matter when the tests mock it or run in memory.

Do not ask and do not go read-only only because there is no environment file or database to inspect. A cloud or cluster CLI context on the machine matters only if the project or its checks use that tool.

Invariant 1, Invariant 2 and Reading configuration safely, below, apply only to a check that may reach outside the workspace, or a workspace with a signal under Invariant 1. Ready or read-only and No git safety net always apply.

### Ready or read-only

**Ready** means, for the code in scope: everything the chosen plan needs is in place (a smaller plan is ready; targets it cannot prove stay untouched), every check that covers the scope runs and passed its canary, and both invariants hold.

Callers this folder cannot see (server-only files, cron jobs, outside callers) never block a run and are never asked about: a server sync or non-git deploy signal switches it to conservative mode.

**Read-only** applies when:

- the user picks read-only or declines a choice the plan needs;
- a check that covers the scope cannot run, or the language runtime cannot run at all;
- an install, a download or a canary fails, or a file the project cannot start without stays missing (a missing file only part of the code needs just leaves that part unchanged);
- an invariant cannot be shown to hold;
- the folder has no git safety net and git is not installed;
- a confirmation is needed but cannot come: the user said up front they will not answer (for example "go ahead without me"), or the session cannot ask.

In an ordinary interactive session, ask the one setup question and wait for the answer:

- A single pick from whole-plan options, workspace and dependencies together, sized to the cleanup: an install the biggest targets' captures need and missing files the code loads, to be put in place before picking. Read-only last.
- Never mark as Recommended an option that leaves only syntax checks because dependencies stay missing, or one that leaves a large part of the scope unverified because a database or other service it runs on is not installed locally. A fake you would have to write does not count as that service.
- The popup holds only the question and what changes the choice:
  - what each option installs, downloads or creates, with version and rough size, whether it touches the original folder, and what it leaves unverified or unchanged;
  - a sync or live risk; the missing files; a confirmation needed below, with its target.
- **Missing files:** list them by folder with relative paths and ask the user to add them before picking.
  - Mark files that hold connections or credentials "use local test values, not the production ones". Never print their contents, and run no check that loads one whose target you cannot confirm as a test one.
  - With a sync risk, give one real path outside the synced folder to put them in, never a placeholder, and copy them into the workspace from there. Keep them out of every commit and patch.
  - The options that need them start with "(missing files added)". Add one for "Added what I could, the rest cannot be found", unless the project cannot start without a missing file.
  - After the pick, check again before asking for a version or installing. If files are still missing after "(missing files added)", remind the user once, listing only those: added now, skip those parts (not when the project cannot start without one), or read-only. Never ask a third time.
  - Never write a stand-in for a missing file. Areas that depend on one stay unchanged; if the project cannot start without it, go read-only.
- Report no other pre-flight results before it or in it; they go in the final report.
- If the pick needs a value you could not read (such as the production database version), print the lookup commands as a code block in a normal message and ask the user to paste the output (no option picker).

If the answer itself shows a problem (for example the test database is remote), do not ask again: stay read-only and put the fix in the setup steps.

If the run turns read-only after pre-flight (an install or canary failed), restore any canary edit, remove the branch, worktree, clone or copy you made, undo an in-place `git init` (delete `.git/` and the `.gitignore` you created or the lines you added), and report what was left.

In the read-only state:

- **Allowed:** reading files, searching, counting lines, and static analysis that writes nothing (no cache or report files inside the project).
- **Not allowed:** editing or creating files in the project or in `.git/` (no `git init`, no branch, no commit), installing, building, running tests, linters, type checks, canaries or captures, any command that writes files or reaches an outside system, and leaving any record outside the final report: no notes, memory entries, saved summaries or scratch files, wherever the tool would keep them.
- **Keep looking, read-only:** even when the first failed condition already decides the state, inspect the rest (test configuration through a key filter, the scope's duplicates and dead code), so the report is complete.
- **Report, at least, in this order:**
  - the condition that made the run read-only, and the pre-flight facts kept out of the setup question;
  - Findings: vulnerabilities first, then bugs, oddities, risks and opportunities, as the report rules define them;
  - a cleanup plan as a table, one row per candidate (duplicates, dead code, layers, speed-ups), every column filled and named as below (Tier is the tier number, 1, 2 or 3, not a risk level; write the Tier 2 or 3 rows' proof as what must run first):

    | Location | Change | Tier | Expected cut or gain | Proof needed |
    |---|---|---|---|---|
    | `src/a.js:3-9`, `src/b.js:3-9` | share one copy in a new internal module | 1 | -12 lines | existing tests canaried; outputs compared before and after |

    End the table with one total line: the summed expected cut and its percent of the lines in scope.

  - the setup steps that would make the run ready, as their own numbered section (never folded into Decisions for you), concrete enough to follow even when configuration could not be read:
    - what to install or fetch;
    - where to work if the folder may be live or synced (a clone outside it);
    - which test target to create, by name (for example a local `<app>_test` database or a throwaway container) with its own credentials;
    - the test configuration to write, differing from the main one and never copied from a server;
    - how to confirm both invariants hold; the commands to run; then run code-barber again;
  - Decisions for you.

### No git safety net

Never edit in place without git (no repository, or files that a parent repository ignores or does not track).

Pre-flight puts the choice into the setup question: `git init` here (the default), the outside copy below, or read-only; without an answer, or without git installed, read-only. If another version control system owns the folder (`.svn/`, `.hg/`), recommend the outside copy.

For `git init` here, never inside a synced folder: first write a `.gitignore` that excludes secrets (`.env*`, keys, credentials), dependency and build folders and large binaries, set `core.autocrlf false`, `git add -A` and check `git ls-files` lists no secret or large binary, commit the baseline, then work on a new branch; report what you created and how to remove it.

### Invariant 1: workspace

Decide first whether the folder is live, or whether changes reach a server as soon as they are saved, committed or checked out. Judge by what is active for this folder at runtime, not by deploy templates committed to the repository: an `ecosystem.config.js`, an nginx file, `appsettings.Production.json` or a production profile in `application.yml` sit in many laptop clones that serve nothing.

Common signals that the folder is live (not exhaustive):

- the environment this folder actually runs with says production or staging: an untracked local environment file, or variables exported in the current shell (`APP_ENV`, `NODE_ENV`, `RAILS_ENV`, `DJANGO_SETTINGS_MODULE`, `ASPNETCORE_ENVIRONMENT`, `SPRING_PROFILES_ACTIVE`), read as described under Reading configuration safely (when the file may not be read, the other signals below still decide).
  - A production or staging value there is enough on its own: treat the folder as live even when no process, port or service for it can be found, because services often run under another account, in a container or from another machine's mount;
- a running process manager, service unit, web server, worker, scheduler or container that uses this path: PM2, systemd units and timers, cron, Supervisor, Celery, Sidekiq, queue workers, IIS, nginx or Apache roots, Docker or Kubernetes mounts;
- a network mount (SFTP, SSHFS, SMB, NFS), or a remote session on a host that serves this path;
- logs inside the folder still being written by a running service.

A path such as `/var/www`, `public_html` or `htdocs` is a hint only: local containers and XAMPP use the same paths.

Common signals that changes sync on save (not exhaustive): editor upload-on-save settings (`uploadOnSave` in `.vscode/sftp.json`, Remote-FS, JetBrains automatic upload), WinSCP "keep remote directory up to date", rsync, lsyncd or unison watchers, Syncthing or similar sync folders, deploy-on-save tasks.

Check only the setting key (for example `grep -o '"uploadOnSave": *[a-z]*' .vscode/sftp.json`); never print these files, they hold credentials.

Common signals that git deploys (not exhaustive): hooks in `.git/hooks`, the `core.hooksPath` directory or `.husky/` that call rsync, scp, ssh, ftp, curl, a cloud CLI or a deploy script: `pre-commit`, `post-commit`, `post-checkout`, `post-merge` and `post-rewrite`.

`git worktree add` and `git checkout` run `post-checkout`, `--no-verify` skips neither it nor `post-commit`, and worktrees share the repository's hooks.

What to do:

- **Live (the folder a production or staging service, worker or job runs from):** never edit, build or test there; read-only. Recommend a separate dev environment, or a clone that runs nothing.
- **A remote dev machine or staging host:** work only in a separate directory that nothing runs from, and only after the user confirms it in the setup question; otherwise read-only.
- **Sync on save:** never write inside a synced or watched folder, `.git/` included (`git worktree add` writes `.git/worktrees/`).
  - With git, `git clone` the repository to a directory outside every synced folder (cloning copies no hooks) and work there; report the clone's path and how to bring the branch back (`git fetch <clone> <branch>`).
  - Uncommitted changes stay in the original; at the end check they still apply, as for a worktree.
  - Without git, use the outside copy below, which needs the setup question.
- **A deploying hook:** do not create a worktree, check out or commit in that repository. Offer in the setup question read-only, or an outside copy without hooks; without an answer, read-only.
- **The outside copy**: copy the files without `.git/`, leaving out secrets (`.env*`, keys, credentials) and large binaries, write a `.gitignore` that excludes them, `git init` with `core.autocrlf false`, commit that as the baseline, and deliver the work as a patch (`git diff --binary <baseline>..HEAD`) with the command to apply it.
- **Unsure:** ask in the setup question; without an answer, read-only.

### Invariant 2: verification

Applies to any test, canary or capture that may reach outside the workspace. Files written inside the worktree, clone or copy do not count.

Common outside targets (not exhaustive): databases, caches (Redis, Memcached), queues and message brokers, shared or object storage, search indexes, cloud and cluster resources, and real third-party APIs (payments, email, SMS, webhooks).

Common signals that a check reaches one (not exhaustive):

- connection settings in `.env*`, `application.yml` or `application.properties`, `appsettings*.json`, `config/database.yml`, settings modules, `<env>` entries in `phpunit.xml`, docker-compose files;
- connection variables exported in the current shell (`PGHOST`, `DATABASE_URL`, `REDIS_URL`, `AWS_PROFILE`): list their names only (`env | cut -d= -f1`), never their values. If the checks would use one, check its target like a configuration value (below) or confirm it in the setup question; otherwise it blocks the check;
- live API keys (for example a `sk_live_` prefix): print only the key names (`awk -F= '/^[^#]*=.*sk_live_/{print $1}' .env`), never the values;
- a cloud or cluster CLI context that points at a real account or cluster (`kubectl config current-context`, `AWS_PROFILE`, `gcloud config list`, `az account show`, Terraform or Pulumi workspaces), when the project or its checks use that tool;
- test scripts that migrate, reset tables, flush caches, purge queues or apply infrastructure (`migrate:fresh`, `db push`, `TRUNCATE`, `FLUSHDB`).

Rules:

- On a server, `127.0.0.1` and `localhost` are often the live database or cache, so "localhost" proves nothing.
- **Never use or copy** a configuration file from a remote, staging or production machine, even one named for tests.
- **Cross-check** each outside target of the tests against the main configuration as a whole address:
  - a database is host, port and database or schema; a cache is host, port, database index and prefix; a queue is broker, virtual host and queue or prefix; storage is endpoint, bucket and path;
  - the test address must not equal the main one (a separate `*_test` database on the same local server is a different address), and the target must be clearly disposable: in memory, a throwaway container or emulator, a sandbox or test-mode account, or a dedicated `*_test` database.
- **Blocked**, so the check does not run, when its target:
  - is on another host or a real cloud or cluster account;
  - has the same address as the main configuration;
  - has a name that is not clearly disposable and no main configuration to compare against;
  - sits on a server whose isolation cannot be cross-checked (for example no main configuration there to tell what `127.0.0.1` is);
  - is a local port forwarded to a remote host (an SSH tunnel);
  - is a real third-party API with live credentials;
  - or may reach a shared live cache or storage.

  The block lifts only when Invariant 1 holds and the user confirmed in the setup question that the target is dedicated and may be wiped. Otherwise the run is read-only: report the risk and the steps to build an isolated test target.
- On a local development machine (no signal under Invariant 1), a local database or service with a clearly disposable test name passes even without a main configuration to compare against.

### Reading configuration safely

- Never open environment or credential files whole, with a file viewer or a search that prints whole lines. Read only the keys you need, through a filter that prints nothing else, for example `grep -E '^((APP|NODE|RAILS)_ENV|DB_(CONNECTION|HOST|PORT|DATABASE)|REDIS_(HOST|PORT|DB|PREFIX)|QUEUE_CONNECTION)=' .env`, or the matching keys of a YAML or JSON file.
- Never read or print passwords, keys, tokens or secrets.
- Connection strings (`DATABASE_URL`, `REDIS_URL`, any `*_URL`, `*_DSN` or `ConnectionStrings` entry) embed passwords: never print them, not even through a filter that prints the whole line when it does not match.
  - Parse them with a strict URL parser that prints only the host, port and database name, and only `unparsed` when anything does not look like a plain `scheme://user:pass@host:port/db` (opaque DSNs, `;` parameters, odd characters in the password), for example:
    `node -e "const l=(require('fs').readFileSync('.env','utf8').match(/^DATABASE_URL=(.*)$/m)||[])[1]||'';const v=l.trim().replace(/^['\"]|['\"]$/g,'');try{if(!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(v))throw 0;const u=new URL(v);if(!/^(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)$/.test(u.hostname)||!/^\/?[A-Za-z0-9_.-]*$/.test(u.pathname)||/@/.test(u.search+u.hash)||(/@/.test(v)&&!u.username&&!u.password))throw 0;console.log(u.hostname,u.port,u.pathname.slice(1))}catch{console.log('unparsed')}"`
  - A string that is not a URL (`host=... password=...`, `Server=...;Password=...`) is never printed: ask in the setup question instead.
- If the project's rules or the session's permissions forbid reading configuration or environment files, read none of them.
  - This skips only the cross-check of connection settings: treat every outside target of the checks as unverified (Invariant 2 blocks them until the user confirms in the setup question) and say so in the report.
  - Every other check still runs in full: Invariant 1's signals that need no secret file (running process managers and services, web server roots, sync settings, git hooks, recent logs, names of exported variables), test scripts that reset state, and the rest of pre-flight. A folder can be live whether or not its environment file is readable.

## Traps

Read General, then only the sections for the languages and layers in scope. Workers and auditors check their diff against the same sections.

### General

- **Reached by name or side effect:** dynamic imports, string lookups, reflection, dependency-injection containers, registration on import (decorators), entry points, deep imports by other packages, scripts outside the source tree, framework conventions (Laravel routes and scheduler, Next.js route files, Django signals, Rails callbacks, pytest fixtures). Search for string forms of a name, not just imports.
- **Copies that look identical but differ:** characters kept or stripped, null handling, rounding, locale, time zone, error messages, ordering, escaping, a security check. Diff them line by line; merge what is truly identical and keep each difference as an argument or table entry. A difference alone is no reason to leave copies apart, except in an access check (below).
- **Callers this folder cannot see:** with a server sync or non-git deploy signal (upload-on-save, SFTP, FTP, rsync or SSH copy deploys, code referring to files missing locally, or the user saying the folder is part of a larger app), a repo-wide search cannot prove a name unused: server-only files, cron jobs or outside callers may reach it. Do not ask; work in conservative mode: never delete, move or rename a file or remove or change anything another file or outside caller could reach (exports, public members, routes, entry points); refactor only inside files. Still scan for dead files and exports, and list them under Decisions for you, recommended default keep, with commands to paste on the server (`crontab -l`, `systemctl list-timers`, a `grep -rln` for the file and symbol names, the access log for the path). Lifted only when the request says nothing outside this folder calls the code. A complete git repository deployed from itself with no such signal is cleaned as usual.
- **Folders loaded by name** (`require("./exporters/" + format)`, plugin or route directories): a shared file placed there becomes a new reachable name.
- **Names:** adding one is not a behavior change; removing or renaming one other code can import is. An import your change leaves unused goes, unless the module re-exports it (`__all__`, an index file, documented API).
- **Newer syntax** (`??`, `?.`, `match`, walrus) can raise the minimum runtime when the project declares none.
- **Numbers and text:** float summation order changes the last cent; regex vs loop differs on Unicode and surrogate pairs.
- **Side effects:** moved transaction boundaries, reordered or merged writes, jobs, events, emails and external calls.
- **Extracting identical blocks** is safe by construction only when the block has no early `return`/`break`/`continue`/`yield` except a tail `return` the caller returns; writes no outer local (including by-value copies such as PHP arrays or Go slice headers); uses no `compact`/`extract`/`locals`/`eval`/`arguments`; gets arguments that are literals or locals already computed (an expression argument is evaluated earlier than before); holds no scope-bound cleanup (`defer`, RAII guards, `finally`, `with`/`using`, locks); and does not depend on `this`/`static::`/`super`, the caller's name, line or stack. The new helper is private and must not collide with a parent, child or trait member. Identical copies in several files may share one internal helper only when each copy is self-contained: every name it does not define resolves to the same binding in every copy (the same module export, or a standard global), it reads and writes no module-level state (caches, counters, `__filename`, `import.meta`), and the shared module follows the next item.
- **Where a merged helper lives:** a helper shared across files goes in a dedicated internal module with no top-level side effects. That module carries only the environment marker or directive its own code needs to run where all its callers already run, if any (e.g. `'use client'` for a hook, `import 'server-only'` when every caller is server-only; none for a pure helper or in frameworks without directives), and imports only the standard library, the minimal framework or platform API of that environment (e.g. `react`, `fs`) and modules every caller already depends on. Never add `'use server'` to share code (its exports become publicly callable server actions), and never put a shared helper in an existing file that carries framework context, an environment marker, global state or business dependencies (e.g. a string helper merged into an i18n provider module). No caller may gain a transitive dependency it did not already have (an external package, a framework runtime, a context, global state or a business module): a leaf kept free of one on purpose stays free of it. Keep the module internal, not a new public export; a helper extracted within one file stays private.
- **Security sweep** (scripted over the whole scope before planning; reading a file is not enough, the line that leaks is often one you skipped). Use `grep -rnEi`, Node or Python, never assume `rg`; skip dependencies and secret files. (1) Secrets in responses, redirects, cookies and logs: take every such call (`res.json`, `res.send`, `res.redirect`, `return response()`, `jsonify`, `echo json_encode`, `console.*`, `logger.*`; outside HTTP, output and log writes such as `echo`, `printf`, `print(`, `fmt.Print*`, `log.Print*`, `System.out`, `println!`, read to the end of the statement where there is no bracket) with its **whole argument up to the matching bracket, however many lines it spans**, and flag it when that text names `token`, `secret`, `password`, `apiKey`, `refresh_token`/`refreshToken` or `access_token`/`accessToken` in any casing or separator, as substrings with no leading word boundary (`refresh[_-]?token`, `api[_-]?key` with `-i`, so `oauthRefreshToken` matches). Without a script: `grep -rnEi -A 12 '<call pattern>' <scope> | grep -Ei '^[^ ]*[-:][0-9]+[-:].*(token|secret|passw|api_?key)'` (the filter matches the line, not the file name). (2) Identity, owner or credential fields taken from the client (`req.body.userId`, `$request->user_id`, a token or role in the body). (3) Every "never", "must not" or "do not" in the project's rule files, each one, turned into a search for its violation; a process rule no code can show (do not push, do not read `.env`) is marked N/A, never skipped silently. Open each hit (`file:start-end`), decide, and list real ones under Findings with location and attack path.
- **Dead files** (also in conservative mode, where they are only listed): scripted over every file in the repository, not just the scope you read (skip dependencies, build output and secret files): for each source file (docs, manifests, licenses and CI or tool configs are searched but never listed as dead), search all other files for its repo-relative path, its file name and its file name without extension as a whole word (imports, `require`, `include`, `<script src>`, config, templates, task files, docs). Every file with zero hits is listed first under Decisions for you, before dead exports and globals, as `k of N files` with each path; a backup copy (`*.bak*`, `*.orig`) goes under Findings.
- **Merging copies of an access check** (ownership, session, permission) without project tests that cover it: allowed only when all of these hold, else leave the copies and report them. (1) Same shape: every copy has the same conditions in the same order, the same error codes and the same response bodies; no difference merged behind a flag or parameter. (2) End to end: the capture sends real requests to every route that uses a changed copy (HTTP or the router), never only the extracted helper, so a caller missing its `if (!ok) return` shows up. (3) Denials have no side effects: cases for another user's resource, another owner's session, expired, missing and malformed input each prove zero writes to the database and zero calls to every stub downstream. (4) One canary per condition: break each security condition in the shared check once, and the end-to-end capture must fail every time.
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

- **Worktree:** `git worktree add -b consolidate/<date>-<zone> ../<repo>-zone-<zone> <wave-a-head>`, with its own dependencies and test state (database, ports, files), canaried before editing. Never link dependency folders to the original; copy or rebuild them as in Baseline and canary, step 2 (Workspace).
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

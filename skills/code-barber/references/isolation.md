# Isolation and the read-only state

Two invariants hold for every run, in every language, framework and platform:

1. **Workspace invariant.** Editing, building and committing never affect anything live (serving users, running workers or scheduled jobs), and never trigger an automatic sync or deploy.
2. **Verification invariant.** Tests, canaries and captures never cause unintended writes or side effects outside the workspace: no persistent state (databases, caches, queues, shared storage), no cloud or cluster resources, no real third-party APIs.

The signals below are common across stacks, not a complete list. When something else could break an invariant, treat it the same way. All of this happens in pre-flight, before any branch, worktree, copy or install. Pre-flight is static: it reads files and probes what is installed, writes nothing and runs no check (test, build, lint, type check); checks first run as canaries, once the run is ready.

## Pure local fast path

Most projects need none of what follows. Isolation passes at once when both hold:

- the workspace shows no live, sync or deploy signal (Invariant 1);
- the checks are purely local with no outside side effects: compilers, type checkers, linters, formatters, and unit tests that touch only memory and the workspace.
  - Judge the checks themselves, not the app's dependencies: the test setup, test files and build or test scripts (`pretest`, `globalSetup`, fixtures) connect to no database, cache, queue, remote host or outside HTTP endpoint (built-in clients such as `fetch` included), run no migrations or resets, and write nothing outside the workspace.
  - A manifest that lists a database driver or HTTP library does not matter when the tests mock it or run in memory.

Do not ask and do not go read-only only because there is no environment file or database to inspect. A cloud or cluster CLI context on the machine matters only if the project or its checks use that tool.

Invariant 1, Invariant 2 and Reading configuration safely, below, apply only to a check that may reach outside the workspace, or a workspace with a signal under Invariant 1. Ready or read-only and No git safety net always apply.

## Ready or read-only

**Ready** means, for the code in scope: everything the chosen plan needs is in place (a smaller plan is ready; targets it cannot prove stay untouched), every check that covers the scope runs and passed its canary, and both invariants hold.

Callers this folder cannot see (server-only files, cron jobs, outside callers) never block a run and are never asked about: a server sync or non-git deploy signal switches it to conservative mode (`references/environment-setup.md` section 5).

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

## No git safety net

Never edit in place without git (no repository, or files that a parent repository ignores or does not track).

Pre-flight puts the choice into the setup question: `git init` here (the default), the outside copy below, or read-only; without an answer, or without git installed, read-only. If another version control system owns the folder (`.svn/`, `.hg/`), recommend the outside copy.

For `git init` here, never inside a synced folder: first write a `.gitignore` that excludes secrets (`.env*`, keys, credentials), dependency and build folders and large binaries, set `core.autocrlf false`, `git add -A` and check `git ls-files` lists no secret or large binary, commit the baseline, then work on a new branch; report what you created and how to remove it.

## Invariant 1: workspace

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
- **The outside copy** (`references/environment-setup.md` section 0, option 2): copy the files without `.git/`, leaving out secrets (`.env*`, keys, credentials) and large binaries, write a `.gitignore` that excludes them, `git init` with `core.autocrlf false`, commit that as the baseline, and deliver the work as a patch (`git diff --binary <baseline>..HEAD`) with the command to apply it.
- **Unsure:** ask in the setup question; without an answer, read-only.

## Invariant 2: verification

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

  The block lifts only when Invariant 1 holds and the user confirmed in the setup question that the target is dedicated and may be wiped. Otherwise the run is read-only: report the risk and the steps to build an isolated test target (`references/environment-setup.md` sections 3 and 4).
- On a local development machine (no signal under Invariant 1), a local database or service with a clearly disposable test name passes even without a main configuration to compare against.

## Reading configuration safely

- Never open environment or credential files whole, with a file viewer or a search that prints whole lines. Read only the keys you need, through a filter that prints nothing else, for example `grep -E '^((APP|NODE|RAILS)_ENV|DB_(CONNECTION|HOST|PORT|DATABASE)|REDIS_(HOST|PORT|DB|PREFIX)|QUEUE_CONNECTION)=' .env`, or the matching keys of a YAML or JSON file.
- Never read or print passwords, keys, tokens or secrets.
- Connection strings (`DATABASE_URL`, `REDIS_URL`, any `*_URL`, `*_DSN` or `ConnectionStrings` entry) embed passwords: never print them, not even through a filter that prints the whole line when it does not match.
  - Parse them with a strict URL parser that prints only the host, port and database name, and only `unparsed` when anything does not look like a plain `scheme://user:pass@host:port/db` (opaque DSNs, `;` parameters, odd characters in the password), for example:
    `node -e "const l=(require('fs').readFileSync('.env','utf8').match(/^DATABASE_URL=(.*)$/m)||[])[1]||'';const v=l.trim().replace(/^['\"]|['\"]$/g,'');try{if(!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(v))throw 0;const u=new URL(v);if(!/^(\[[0-9a-fA-F:.]+\]|[A-Za-z0-9.-]+)$/.test(u.hostname)||!/^\/?[A-Za-z0-9_.-]*$/.test(u.pathname)||/@/.test(u.search+u.hash)||(/@/.test(v)&&!u.username&&!u.password))throw 0;console.log(u.hostname,u.port,u.pathname.slice(1))}catch{console.log('unparsed')}"`
  - A string that is not a URL (`host=... password=...`, `Server=...;Password=...`) is never printed: ask in the setup question instead.
- If the project's rules or the session's permissions forbid reading configuration or environment files, read none of them.
  - This skips only the cross-check of connection settings: treat every outside target of the checks as unverified (Invariant 2 blocks them until the user confirms in the setup question) and say so in the report.
  - Every other check still runs in full: Invariant 1's signals that need no secret file (running process managers and services, web server roots, sync settings, git hooks, recent logs, names of exported variables), test scripts that reset state, and the rest of pre-flight. A folder can be live whether or not its environment file is readable.

# Setting up local verification

## Hard rules

- **Install nothing until the user picks an option that includes it.** Installing software changes their machine, which they did not necessarily agree to when they asked for a refactor.
- **A fake you would have to write does not count.** Only existing local checks or in-memory fakes can cover code that runs on a database or another service; a stand-in you write never replaces the local service in the Recommended option.
- **Never Recommended, though it may be listed:**
  - when dependencies are missing, an option that leaves only syntax checks (`node --check`, `php -l`, `py_compile`): nothing loads the modules, so no test, symbol check or capture can run. Recommend the workspace plus installing the dependencies, or read-only when that install cannot be offered;
  - when the sizing rule below applies, an option without that local service.
- **Ask once**, at the start, never per item and never again later, and wait for the answer; the only further questions, each at most once, are the reminder about files still missing (Missing files) and the follow-up for values the pick needs that you could not read (Values you could not read). Put everything that is missing into a single plan and offer it as one question.
- **Never write a stand-in for a missing file.** What depends on it stays unchanged (Missing files).
- **Outside the approved plan**, anything found later is not installed. If a check that covers the scope needs it, the run is read-only (`references/isolation.md`); otherwise list it under Decisions for you and work with what runs.
- **When the chosen plan cannot be carried out**, install nothing, create no test database or environment file, and stay read-only (`references/isolation.md`).
  - This covers: the user picks read-only, an install fails, or no answer can come because the user said not to wait or the session cannot ask.
  - The report gives the section 1 plan, unknown production versions and server-only framework files included, as ordered setup steps.

## Which sections apply

Apply `references/isolation.md` first. Then:

- section 0, whenever the folder has no git safety net;
- section 2b, to every new worktree, clone or copy;
- section 5, whenever code may have callers this folder cannot see;
- the rest, when pre-flight finds setup missing for checks that would run "after setup" or for captures of the biggest targets (The setup question).

## The setup question

One question with one list of options, answered with a single pick; then the run starts and asks nothing more, except one reminder about files still missing and one follow-up for values the pick needs that you could not read (both below).

**What the popup says.** It must be clear at a glance, so it holds only what changes the choice:

- **Question text:** one or two short sentences: the risk that limits the choice, if there is one ("saving in this folder uploads to the server"), then the question.
- **Each option, one line:**
  - what it installs, downloads or creates, with version and rough size (a version you could not read: say you will ask for it after the pick);
  - whether the original folder is touched;
  - what stays unverified or unchanged, if anything, and roughly what that costs, from shallow signals ("route handlers stay untouched"; never read source in bulk to count).
- **Missing files**, if any, and any **confirmation** `references/isolation.md` needs, naming its target (a test database that may be wiped, a separate directory on a staging host).

Everything else goes in the final report, under `## Verification` or `## Why read-only`: other pre-flight findings, which duplicates were found, why an option is recommended, where engine and version were read, how the harness works.

**How to ask:**

- **Silent until the question:** write no summary of pre-flight results before it (a summary followed by more probing looks like trouble); finish probing first.
- **Never a questionnaire:** do not split workspace, dependencies, test services and confirmations into separate questions, tabs or form fields. Each option is a whole plan, where to work together with what gets installed, so one pick decides everything.
- **Two to four options**, recommended first, read-only last.
- **Recommended** is the option that makes the run ready with the strongest checks and captures that cover the scope, within the hard rules above.
- **A smaller plan** is still ready: targets it cannot prove stay untouched. A user who picks less must know what they gave up; the report repeats it.
- **Never ask** whether a server holds other files, cron jobs or outside callers (section 5). Files the code here loads are different: they go in the plan.

**Size it to the cleanup**, not just the project's own checks:

- The sizing rule: when a large part of the scope (by line counts; routes, handlers, models, pages) runs on something this machine lacks and no check that runs covers it, the Recommended option installs it locally, same engine and version as production (section 1).
- "Something this machine lacks" is a database server, or a browser automation tool such as Playwright for frontend code, even when a browser is installed, but only when the static scan finds about 50 or more lines of frontend duplicates to cut.
- Read engine and version from CI, Docker, deploy notes or lock files; when they cannot be read, the follow-up below asks for them.
- Install browser automation in its own scratch folder outside the project, never into the project's or the workspace's dependencies or manifests.
- "Only Tier 1" is not a plan for such code: it leaves the biggest duplicates untouched.
- Stubs for third-party APIs are code you write in the harness: never a question.
- Never add a service when existing local checks or in-memory fakes already cover the targets.

**Missing files** the code or its checks load (a `require`/`include` target, a schema, a template; never a real or server environment file, local test ones follow section 4):

- **List them in the question text**, folder by folder, with relative paths, and ask the user to add them **before** picking (example below). More than 10: show the first few and "and N more files"; the full list goes in the report.
- **Fetch command:** only when a non-secret project file (deploy notes, a script) really names the host and path. Never invent one or print a placeholder like `<host>:<path>`; never open credential, SFTP or environment files to find it.
- **Files that hold connections or credentials** (database, mail, payment or API settings) come first in the list, each marked "use local test values, not the production ones".
  - Never print their contents; check their target only as Reading configuration safely in `references/isolation.md` allows.
  - When you cannot confirm that a target is a test one, run no check that loads the file.
- **Where to put them:** at their relative paths in the project. With a sync risk, never in the original folder:
  - give one real absolute path the user can copy, outside every synced or watched folder, for example the parent folder plus `<folder>-missing-files`, with every part filled in, never a placeholder;
  - the user creates that folder and keeps the same relative paths inside it; pre-flight writes nothing.
- **A core file** is one without which the project cannot start or load (an entry point, a bootstrap file, a module everything loads). Decide this in pre-flight, from the code.
- **Options, four at most:**
  - one or two plans that need the files, each label starting with "(missing files added)";
  - "Added what I could, the rest cannot be found": it checks the files again, then installs the same as the recommended option; areas that depend on a missing file stay unverified and unchanged; read-only if the project cannot start. Leave this option out when a core file is missing: its result would be read-only;
  - read-only, last.
- **After the pick, check the files again first**, before asking for a version and before installing anything:
  - "(missing files added)" and files are still missing: remind the user **once**, in a second popup that lists only those, with "Added now, check again and continue", "The rest cannot be found, skip those parts" and "Read-only". When a core file is among them, leave out the skip option. After this pick check again, and never ask a third time: what is still missing cannot be found;
  - "the rest cannot be found": go on with the files that are really missing now.
- **Files that cannot be found:** if a core file is among them, go read-only and say so under `## Why read-only`. Otherwise leave every area that depends on one unchanged, clean up the rest as usual, and stay in conservative mode (section 5).
- **Files the user added:** copy them into the workspace at the same relative paths when it is a worktree, clone or copy, and keep them out of every commit and patch (section 5).
- **Report:** `## Verification` lists the areas skipped for missing files; `## Findings` lists the files the code refers to that are not here.

For example, a git project with files missing:

```
These files are missing here:
- config/
  - mail.php (use local test values, not the production ones)
  - tax.php
- includes/
  - legacy_auth.php

Please add them first, then pick an option:
1. (missing files added) Branch + packages + test database (Recommended): Composer packages (about 40 MB) and a local test MariaDB 10.11 (about 250 MB). Changes go on a new branch. Unverified: live payment calls.
2. (missing files added) Branch + packages: Composer packages (about 40 MB). Changes go on a new branch. Database code stays unverified and unchanged.
3. Added what I could, the rest cannot be found: checks again, then installs the same as the recommended option. Areas that depend on a missing file stay unverified and unchanged; read-only if the project cannot start.
4. Read-only: installs and changes nothing; you get findings and a cleanup plan.
```

**Values you could not read** (the production database engine and version, a runtime version):

- Never ask the user to pick an option and also type the value into Other. Ask the setup question normally.
- Only if the pick needs the value, print in a normal message, in the user's language, where it can be read and the commands to read it as a code block (copyable, unlike the question popup), and ask the user to paste the output there.
- A plain reply, never an option picker, whose guessed options would lose the minor version. For a database server, for example:

  ```
  mysql -V                              # on the server over SSH (MySQL or MariaDB client)
  mysql -u <user> -p -e "SELECT VERSION();"   # the server itself; "10.6.x-MariaDB" means MariaDB
  psql -c "SHOW server_version;"         # PostgreSQL
  ```

- Also name where a hosting panel shows it, if the deploy signals point to one. Never read credential or environment files to fill in these commands.

For example, a Node project synced to a server, with no git, no `node_modules` and no local database:

```
Saving in this folder uploads to your server, so I would work in a copy outside it. Which setup should I use?
1. Copy + packages + test database (Recommended): npm ci (about 40 MB) and a portable MariaDB 10.11 on 127.0.0.1 (about 250 MB). Original folder untouched. Unverified: live payment calls.
2. Copy + packages: npm ci (about 40 MB). Original folder untouched. Route handlers stay unverified and unchanged, so most duplicates remain.
3. Read-only: installs and changes nothing; you get findings and a cleanup plan.
```

## 0. No git safety net

Never edit files in place without git: a failed or half-applied change could not be undone. This section applies when:

- `git rev-parse --show-toplevel` fails (not in a repository), or
- it succeeds, but the files in scope are ignored or untracked by that parent repository (`git check-ignore` matches them, or `git ls-files` lists none of them). The parent's history protects nothing here; never commit the folder into it.

Look first, changing nothing: is git installed (`git --version`), and does another version control system own the folder (`.svn/`, `.hg/`, `.bzr/`, `CVS/`, `_darcs/`)? A `git init` beside another system tangles the two; say so and recommend option 2.

Put the choice into the setup question, even when nothing else needs installing, each option combined with the dependency plan. Option 1 is the default unless option 2 is recommended below; without an answer, option 3.

1. **`git init` here (default).** Never inside a synced or watched folder (`references/isolation.md`).
   - `git init`, then `git config core.autocrlf false`.
   - Check `.gitignore`; create it or add the lines it lacks, excluding:
     - secrets (`.env*`, `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa*`, `*.keystore`, files such as `credentials.json` or `service-account*.json`);
     - dependency and build folders (`node_modules/`, `vendor/`, `.venv/`, `venv/`, `__pycache__/`, `build/`, `dist/`, `target/`, unless the folder holds hand-written source with no build that recreates it);
     - large binaries (archives, media, database dumps, anything over about 5 MB).
   - `git add -A`, then check `git ls-files` by name and size: no secret and no large binary may be staged. If one is, fix `.gitignore` and stage again.
   - Commit the baseline (`code-barber: baseline`) on the default branch, then work on a new branch `cb-work/<date>`.
   - Report what was created or changed: `.git/`, and `.gitignore` (created, or the lines added). To undo: `git switch <default branch>` restores the original files; then delete `.git/`, and delete `.gitignore` if it was created or remove the added lines. To keep the changes without git, stay on `cb-work/<date>` and delete `.git/` the same way.
2. **An outside copy.** The original folder is not changed at all.
   - Copy the folder to a new directory outside it and outside every synced or watched folder (for example `<parent>/<folder>-code-barber-<date>`), leaving out the same secrets and large binaries as option 1. Give the copy its dependencies as in section 2b (copy self-contained folders, rebuild the rest offline; a download goes into the setup plan).
   - In the copy: `git init`, `core.autocrlf false`, write the option 1 `.gitignore`, then commit the baseline **including that `.gitignore`**, so it never appears in the patch. Work on `cb-work/<date>`.
   - If a check needs an environment file that was left out, do not copy or recreate it from the original: put creating a local test one (section 4) in the setup plan; if that is not approved, the run is read-only.
   - At the end, write the patch outside the original folder: `git diff --binary <baseline>..HEAD > <copy>/../<folder>-code-barber-<date>.patch`.
   - Report the copy's path, the patch's path, the changed files (`git diff --name-status <baseline>..HEAD`) and how to apply it from inside the original folder: `git apply --check <patch>`, then `git apply <patch>` (works outside a repository too). Fallback: `patch -p1 < <patch>`, which cannot apply binary changes.
3. **Read-only.** Change no file anywhere; report as `references/isolation.md` describes.

**Git not installed:** option 3; the setup steps start with installing git.

## 1. Write the plan

For each missing piece, one line: what, which version, where it goes, how to remove it later. The popup shows only what, version and size; the full plan goes in the report. For example:

```
Backend tests need:
- PHP 8.2.36 (same as production), user-level install via winget        remove: winget uninstall
- MariaDB 10.11.20 (same as production), portable zip in ~/tools,        remove: delete the folder
  listening on 127.0.0.1 only, data in ~/tools/mariadb-data
- Composer, installer signature verified, in ~/tools/composer            remove: delete the folder
- A test database `app_test` with its own user, holding no real data
- A test environment file with local values only (you create it, or I do with your OK)
```

If the production engines and versions (for example MySQL or MariaDB, and which release) cannot be read from CI, Docker files, `.tool-versions`, `.nvmrc`, `composer.json`/`package.json` engine fields or lock files, ask for them in the follow-up (The setup question). A check that passes on a different major version proves little.

## 2. Install

- **Same versions as production**, down to the minor version for databases and language runtimes when you can get them.
- **User-level and portable** where possible (version managers, user-scope package managers, portable zips) rather than system services; nothing that needs administrator rights unless approved in the setup plan.
- **Verify what you download**: compare checksums or signatures with the ones the project publishes before running an installer.
- **Bind servers to localhost** (`127.0.0.1`), never to all interfaces. A local database with a default or empty root password must not be reachable from the network.

## 2b. Dependencies in a new worktree

A worktree starts without the ignored dependency folders. Never symlink or junction them to the original checkout: modules can then resolve back into the original's code (making the canary lie), tools may write into the original, and some bundlers reject the link anyway.

- **Copy** only self-contained folders that hold no absolute paths or links back to the original: a plain npm or Yarn classic `node_modules`, Composer `vendor`, Bundler `vendor/bundle`. Copying needs no approval; it touches nothing outside the worktree.
- **Rebuild** everything else, from the lock file, in the worktree: Python virtualenvs (`.venv` hard-codes its path), pnpm (`node_modules` links into a content store), Yarn Plug'n'Play, npm/Yarn/pnpm workspaces and anything else with links between packages, native builds tied to a path.
  - A rebuild that downloads goes into the setup plan for approval; an offline one (local cache or store only) does not, and still follows every rule in this section.
- **Shared read-only caches** (Go modules, Cargo registry, Yarn PnP global cache) need nothing; they hold no project code.
- After copying or rebuilding, confirm project code resolves inside the worktree and packages inside it or a shared read-only cache, never the original checkout (for example `node -p "require.resolve('<pkg>')"`, `python -c "import <pkg>; print(<pkg>.__file__)"`), then run the canary.

## 3. Test database

- One database used only for tests, created empty, with a user that can access only that database.
- Treat it as disposable: many suites drop and recreate every table on each run.
- Never point tests at a shared, staging or production database, and never copy their environment files to get connection settings. Even "staging" often shares its database with a live test site, and running the suite there wipes it.

## 4. Test environment file

Frameworks that read settings from environment files (Laravel `.env.testing`, Django settings modules, Rails `database.yml` with `test:`, Node `.env.test`) need one for local tests.

- Contents: only what the tests need and only local values: the environment name, the local test database, a freshly generated app key if the framework requires one. No real API keys: tests should not reach outside services; if they do, that is worth reporting.
- The user creates it, or you create it once the setup plan is approved. After it holds a generated key, treat it like any other secret file: do not read it back or print it.
- Confirm it is ignored by version control before writing it.

## 5. Callers this folder cannot see: conservative mode

Code may be reached from places a repo-wide search cannot see: files that exist only on a server, cron jobs, webhooks, other apps calling a URL or script. Many such projects were deployed with an AI's help, so the user often cannot say what is out there. Never ask about it; decide from signals.

- **Signals** (any one):
  - sync or upload settings and tasks (upload-on-save, SFTP or FTP, rsync, scp, SSH copy scripts, editor deploy tasks);
  - a deploy that copies files instead of building from the repository;
  - references to files missing locally (imports and `require`/`include` paths, autoload and config entries, templates, entry points named in cron, PM2, systemd, Procfile, Dockerfile or deploy steps, `vendor/autoload.php` with no `composer.json`; any the code here loads also go in the setup plan as files to supply);
  - the user saying the folder is part of a larger app.
- **Not affected:** a complete git repository deployed from that repository (CI, `git pull`, platform build) with none of these: clean dead code as usual.
- **Conservative mode**, by default, without a question: changes stay inside files.
  - Never delete, move or rename a file, and never remove, rename or change the signature of anything another file, URL, scheduler or outside caller could reach (exports, public and protected members, top-level functions and classes in languages without modules, routes, script entry points).
  - Inside a file everything else stays open: merge duplicates into a private helper in the same file, delete unused private members and locals, collapse layers within the file, speed-ups, comments.
  - It is lifted only when the user's request says nothing outside this folder calls the code, or missing files were the only signal and the user supplied them; a sync or deploy signal keeps it on.
- **Report**, after the dead-file scan in `references/traps.md` (keeping them is no reason to skip it), the whole files and exports that look dead under Decisions for you (recommended default: keep until confirmed), each with its evidence and commands to paste on the server, for example:

  ```
  crontab -l; ls /etc/cron.d; systemctl list-timers --all                  # scheduled callers
  grep -rln --exclude-dir={vendor,node_modules} -e 'legacy-export.php' -e 'buildLegacyCsv' /path/to/app   # server-only references
  grep -h 'legacy-export.php' /var/log/nginx/access.log* | tail -5         # still requested?
  ```

  Add the missing folders as a suggested fetch scope, leaving out environment files, `storage/` or upload folders, logs, sessions and installed dependency folders. Never use deploy credentials found in config files. In a read-only run, these candidates go in the cleanup plan, marked "confirm on the server".
- **Files the user supplies** stay out of version control and out of the patch without touching a tracked file: list them in `.git/info/exclude` (or, in a repository you created, its `.gitignore`), and confirm `git status` stays clean afterwards.

## 6. Make the setup repeatable

Record what was done (versions, paths, how to start the database, the exact test command) where the user can find it again. A small script that starts the local database if it is not running and then runs the tests saves the next session from rediscovering it. Note there any command that only works with a specific flag (for example `php artisan test --env=testing` in a checkout without a `.env`).

## 7. Then run the canary

A freshly set up environment is exactly where checks silently test the wrong thing. Run the canary from SKILL.md before trusting it.

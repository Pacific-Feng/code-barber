# Finding and running a project's checks

The baseline is only as good as the checks in it. Look for what the project itself uses before inventing anything: its CI configuration is the best single source, because it lists the commands the team already trusts.

## Where to look, in order

1. **CI configuration**: `.github/workflows/*.yml`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`, `.circleci/config.yml`, `bitbucket-pipelines.yml`. Copy the commands, including environment variables and services (databases, caches) they start.
2. **Task runners**: `package.json` scripts, `Makefile`, `justfile`, `Taskfile.yml`, `composer.json` scripts, `pyproject.toml` (`[tool.*]` sections, hatch/poe/nox/tox), `noxfile.py`, `tox.ini`, `build.gradle`/`pom.xml`, `Rakefile`.
3. **Contributor docs**: `CONTRIBUTING.md`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/development*`. These often name the one command that matters and the traps.
4. **Other runners, only if the above leave gaps**: editor tasks (`.vscode/tasks.json`), compose files, top-level scripts.
5. **Tool configs present in the repo**: a config file means the team uses the tool, even if no script runs it (`.eslintrc*`/`eslint.config.*`, `tsconfig.json`, `ruff.toml`, `mypy.ini`, `phpstan.neon`, `.rubocop.yml`, `clippy.toml`, `.golangci.yml`).

If several workspaces exist (monorepo, separate frontend and backend folders), baseline each one separately with its own working directory.

## Typical checks per ecosystem

| Ecosystem | Type check | Lint | Tests | Build |
|-----------|-----------|------|-------|-------|
| TypeScript / JavaScript | `npx tsc --noEmit` (per tsconfig) | `npm run lint` or `npx eslint <files>` | `npm test`, `npx vitest run`, `npx jest` | `npm run build` |
| Python | `mypy`, `pyright` | `ruff check`, `flake8`, `pylint` | `pytest` | `python -m build` (packages only) |
| PHP / Laravel | `vendor/bin/phpstan analyse` | `vendor/bin/pint --test`, `phpcs` | `php artisan test` or `vendor/bin/phpunit` | - |
| Go | (compiler) `go vet ./...` | `golangci-lint run` | `go test ./...` | `go build ./...` |
| Rust | (compiler) `cargo check` | `cargo clippy -- -D warnings` | `cargo test` | `cargo build` |
| Java / Kotlin | (compiler) | `checkstyle`, `ktlint`, `detekt` | `./gradlew test`, `mvn test` | `./gradlew build`, `mvn package` |
| Ruby | `srb tc`, `steep` | `rubocop` | `bundle exec rspec`, `rails test` | - |
| .NET | (compiler) | `dotnet format --verify-no-changes` | `dotnet test` | `dotnet build` |

Prefer the project's wrapper (`npm run lint`) over the raw tool when both exist, since the wrapper carries the project's flags.

## Recording lint and type findings per file

Totals hide trades: one finding fixed and one introduced looks like "no change". Capture findings in a machine-readable form when the tool offers one and key them by file and rule:

- ESLint: `npx eslint -f json <paths>`; TypeScript: parse `tsc --noEmit --pretty false` lines `file(line,col): error TSxxxx`.
- Ruff: `ruff check --output-format json`; mypy: `--no-error-summary` and parse `file:line: error:`.
- PHPStan: `--error-format=json`; Pint: `--test --format=json`.
- golangci-lint: `--out-format json`; Clippy: `cargo clippy --message-format=json`.

Line numbers shift when code is removed, so compare by file, rule and message, not by line. A finding whose line moved is the same finding.

To compare a file against its pre-change version without leaving your branch, lint a temporary copy of the base version next to it (`git show <base>:path/to/file > path/to/file.__base.ext`), lint both, then delete the copy.

## Traps

- **Tests that need services.** Database-backed suites (Laravel, Rails, Django) need a test database and a test environment file. Find how CI provides them. Never point tests at a database that holds real data: many suites drop and recreate every table. If you cannot get a test database that passes `references/isolation.md` (approved, isolated, disposable), run no test and edit nothing: the run is read-only, and the report's setup steps say how to create one.
- **Environment selection.** Some runners must be told the environment explicitly; for example, in a Laravel checkout without a `.env`, `php artisan test` boots with default settings before handing off to PHPUnit, while `php artisan test --env=testing` uses `.env.testing`. If a suite fails before running any test, check this first.
- **Secrets.** Do not read, print or copy `.env` files or credentials to find out what a check needs (isolation checks read connection keys only, through a filter: `references/isolation.md`); read the code and CI config instead, and put anything missing in the setup plan (in a read-only run, into the setup steps).
- **Shared build output.** A dev server and a production build of the same app may share an output folder (`.next/`, `dist/`, `target/`). Building while the user's dev server runs can break it. Use a separate `git worktree` for builds, with its own dependencies copied or rebuilt offline (`references/environment-setup.md` 2b; a download goes in the setup plan), and sync the source into it.
- **Line endings.** With `core.autocrlf=true` (common on Windows), `git checkout`/`git restore` can rewrite files with CRLF, and whitespace linters then flag every line. Restore with `git -c core.autocrlf=false checkout -- <file>`, and if a check suddenly fails on untouched lines after a restore, suspect this before the code.
- **Stale build output.** If tests import built output (`dist/`, `build/`), run the build before every test run, and clean it first when files were deleted or renamed, or old files keep tests green.
- **Flaky tests.** If a test fails in the baseline only sometimes, run the baseline twice and mark it flaky. Then a failure in that test after a batch needs a re-run before it counts.
- **Slow suites.** Run the fast, targeted checks after each batch and the full suite after every batch if it takes minutes, or after every few batches if it takes much longer. In the second case, if the full run fails, bisect the batches since the last full run.
- **Snapshot tests.** A consolidation that changes rendered output will fail snapshot tests; that is the point. Do not update snapshots to make a batch pass. A changed snapshot means behavior changed.

## Worktrees and copies that still run the original

A worktree or copy can pass every check while testing the original checkout: a symlinked or junctioned `vendor/` or `node_modules/` whose autoloader resolves paths through the link (Composer, some bundlers), a global install, or a path baked into config. The canary catches it: break a line in the copy and the check must fail. If it does not, give the copy its own dependency folder (copy it, or rebuild offline as in `references/environment-setup.md` 2b) before going on.

## Parallel worktrees

Worktrees running checks at the same time must not share state: give each its own test database (a distinct database name passed to the test process, never a database holding real data), its own build output and its own ports. Suites that drop and recreate tables will otherwise break each other at random. If that isolation is expensive (a large dependency copy per worktree, a database server per run), work the zones one after another in a single worktree instead.

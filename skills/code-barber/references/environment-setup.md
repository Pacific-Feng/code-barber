# Setting up local verification

Use this when the baseline step finds checks that would run "after setup". Put everything that is missing into a single plan, show it to the user, and install nothing until they approve it. Installing software changes their machine, which they did not necessarily agree to when they asked for a refactor. Ask once for the whole plan, not once per item; come back only if something outside the approved plan turns out to be needed.

## 1. Write the plan

For each missing piece, one line: what, which version, where it goes, how to remove it later. For example:

```
Backend tests need:
- PHP 8.2.36 (same as production), user-level install via winget        remove: winget uninstall
- MariaDB 10.11.20 (same as production), portable zip in ~/tools,        remove: delete the folder
  listening on 127.0.0.1 only, data in ~/tools/mariadb-data
- Composer, installer signature verified, in ~/tools/composer            remove: delete the folder
- A test database `app_test` with its own user, holding no real data
- A test environment file with local values only (you create it, or I do with your OK)
```

Ask for the production versions if they cannot be read from CI, Docker files, `.tool-versions`, `.nvmrc`, `composer.json`/`package.json` engine fields or lock files. A check that passes on a different major version proves little.

## 2. Install

- **Same versions as production**, down to the minor version for databases and language runtimes when you can get them.
- **User-level and portable** where possible (version managers, user-scope package managers, portable zips) rather than system services; nothing that needs administrator rights unless the user agrees.
- **Verify what you download**: compare checksums or signatures with the ones the project publishes before running an installer.
- **Bind servers to localhost** (`127.0.0.1`), never to all interfaces. A local database with a default or empty root password must not be reachable from the network.

## 3. Test database

- One database used only for tests, created empty, with a user that can access only that database.
- Treat it as disposable: many suites drop and recreate every table on each run.
- Never point tests at a shared, staging or production database, and never copy their environment files to get connection settings. Even "staging" often shares its database with a live test site, and running the suite there wipes it.

## 4. Test environment file

Frameworks that read settings from environment files (Laravel `.env.testing`, Django settings modules, Rails `database.yml` with `test:`, Node `.env.test`) need one for local tests.

- Contents: only what the tests need and only local values: the environment name, the local test database, a freshly generated app key if the framework requires one. No real API keys: tests should not reach outside services; if they do, that is worth reporting.
- The user creates it, or you create it after they agree. After it holds a generated key, treat it like any other secret file: do not read it back or print it.
- Confirm it is ignored by version control before writing it.

## 5. Framework files that live only on servers

Some repositories track only part of an application (for example only `app/`, `config/`, `routes/`, `tests/` of a Laravel app), while `artisan`, `composer.json`, `bootstrap/` and `public/` exist only on the servers. Tests cannot run without them.

- Ask the user to fetch them from a server, or to point you at how they deploy and fetch. Do not use deploy credentials you find in config files.
- Exclude secrets and user data when fetching: environment files, `storage/` or upload folders, logs, sessions, installed dependency folders.
- Keep them out of version control (an allow-list `.gitignore` that tracks only the code folders works well), and confirm `git status` stays clean afterwards.

## 6. Make the setup repeatable

Record what was done (versions, paths, how to start the database, the exact test command) where the user can find it again. A small script that starts the local database if it is not running and then runs the tests saves the next session from rediscovering it. Note there any command that only works with a specific flag (for example `php artisan test --env=testing` in a checkout without a `.env`).

## 7. Then run the canary

A freshly set up environment is exactly where checks silently test the wrong thing. Run the canary from SKILL.md before trusting it.

# Parallel Wave B zones

Read only when the Partition rule allows parallel zones (2+ zones of 5+ files each, and every worktree can cheaply get its own dependencies and test state).

## Work order, one per worker

- **Worktree:** `git worktree add -b consolidate/<date>-<zone> ../<repo>-zone-<zone> <wave-a-head>`, with its own dependencies and test state (database, ports, files), canaried before editing. Never link dependency folders to the original; copy or rebuild them as in `references/environment-setup.md` 2b.
- **Writable files**, listed explicitly; everything else is read-only.
- **Frozen signatures**: everything the zone exports to other zones.
- **Findings to act on**, with paths and lines.
- **Proof tier** for each finding.
- **Traps**: the `references/traps.md` sections that apply.

A worker reads only its files and the type declarations of what they import, never rescans the repo, runs only its zone's checks, and returns commit hashes, `--shortstat`, speed numbers, security checks kept and checks run, without prose.

## Integrate

1. Before a zone is merged, someone other than its author (a fresh sub-agent, or you when a worker wrote it) audits it: `git diff -U3` for hand edits; the script, `--stat` and the riskiest hunks for scripted or dead-code commits. Check for anything outside its files, boundary drift, anything from `references/traps.md`, and a weaker security check.
2. Merge zones one at a time. After each, run a clean build and the full suite and captures. Revert a merge that breaks anything and find out why.
3. Remove the worktrees and their branches.

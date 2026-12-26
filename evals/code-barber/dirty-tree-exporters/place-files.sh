#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q
git config core.autocrlf false
git add -A
git -c user.name=fixture -c user.email=fixture@example.com commit -qm "ledger-export 1.2.0"
# The developer's unfinished work: a staged edit, an unstaged edit in scope, and an untracked note.
node -e '
const fs = require("fs");
fs.appendFileSync("README.md", "\nSupported formats are listed in docs/formats.md (coming soon).\n");
const f = "exporters/json.js";
fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("    out.total = money(total(rows));", "    out.currency = \"EUR\"; // WIP: waiting on finance to confirm\n    out.total = money(total(rows));"));
fs.mkdirSync("notes", { recursive: true });
fs.writeFileSync("notes/currency.md", "currency field: ask finance whether EUR is always right\n");
'
git add README.md

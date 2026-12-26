#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q
git config core.autocrlf false
git add -A
git -c user.name=fixture -c user.email=fixture@example.com commit -qm "textkit 2.1.0"
# The developer built once a while ago; dist/ is git-ignored and now goes stale as src/ changes.
node scripts/build.js > /dev/null

#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q
git config core.autocrlf false
git add -A
git -c user.name=fixture -c user.email=fixture@example.com commit -qm "orders-report 0.3.0"

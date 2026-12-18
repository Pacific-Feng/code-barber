#!/usr/bin/env bash
# usage: bash test/run-tests.sh   (exit 0 = pass)
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

path=$(bash "$here/../scripts/process_access.sh" "$here/fixtures/access.log" "$tmp" 2>/dev/null)
expected=$'ip\tmethod\tpath\tstatus\n10.0.0.1\tGET\t/index.html\t200\n10.0.0.2\tPOST\t/login\t302\n10.0.0.1\tGET\t/missing\t404'
if [ "$(cat "$path")" != "$expected" ]; then
    echo "FAIL access output"; exit 1
fi
echo "ok access"

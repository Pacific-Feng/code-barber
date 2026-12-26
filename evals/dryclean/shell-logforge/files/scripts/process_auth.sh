#!/usr/bin/env bash
# Extracts sshd lines from an auth log, with passwords masked.
# usage: process_auth.sh <log> <outdir>
set -euo pipefail

if [ $# -ne 2 ]; then
    echo "usage: process_auth.sh <log> <outdir>" >&2
    exit 64
fi
log=$1
outdir=$2

if [ ! -f "$log" ]; then
    echo "no such file: $log" >&2
    exit 66
fi
mkdir -p "$outdir"

out="$outdir/auth-$(basename "$log" .log).tsv"
printf 'line\tmessage\n' > "$out"

count=0
kept=0
# IFS= keeps the indentation of continuation lines; the parser downstream needs it.
while IFS= read -r line; do
    count=$((count + 1))
    case "$line" in
        *sshd*)
            masked=$("${PYTHON:-python3}" "$(dirname "$0")/../py/redact.py" "$line")
            printf '%s\t%s\n' "$count" "$masked" >> "$out"
            kept=$((kept + 1))
            ;;
    esac
done < "$log"

echo "auth: $kept of $count lines" >&2
echo "$out"

#!/usr/bin/env bash
# Extracts AUDIT records.
# usage: process_audit.sh <log> <outdir>
set -euo pipefail

if [ $# -ne 2 ]; then
    echo "usage: process_audit.sh <log> <outdir>" >&2
    exit 64
fi
log=$1
outdir=$2

if [ ! -f "$log" ]; then
    echo "no such file: $log" >&2
    exit 66
fi
mkdir -p "$outdir"

out="$outdir/audit-$(basename "$log" .log).tsv"
printf 'user\taction\n' > "$out"

count=0
kept=0
while read -r line; do
    count=$((count + 1))
    case "$line" in
        AUDIT*)
            set -- $line
            printf '%s\t%s\n' "$2" "$3" >> "$out"
            kept=$((kept + 1))
            ;;
    esac
done < "$log"

# The nightly job reads this count from stdout, so it goes there, before the path.
echo "audit: $kept of $count lines"
echo "$out"

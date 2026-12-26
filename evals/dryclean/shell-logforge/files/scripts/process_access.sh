#!/usr/bin/env bash
# Extracts web requests from an access log.
# usage: process_access.sh <log> <outdir>
set -euo pipefail

if [ $# -ne 2 ]; then
    echo "usage: process_access.sh <log> <outdir>" >&2
    exit 64
fi
log=$1
outdir=$2

if [ ! -f "$log" ]; then
    echo "no such file: $log" >&2
    exit 66
fi
mkdir -p "$outdir"

out="$outdir/access-$(basename "$log" .log).tsv"
printf 'ip\tmethod\tpath\tstatus\n' > "$out"

count=0
kept=0
while read -r line; do
    count=$((count + 1))
    case "$line" in
        '#'*|'') continue ;;
    esac
    set -- $line
    if [ "$2" = "GET" ] || [ "$2" = "POST" ]; then
        printf '%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" >> "$out"
        kept=$((kept + 1))
    fi
done < "$log"

echo "access: $kept of $count lines" >&2
echo "$out"

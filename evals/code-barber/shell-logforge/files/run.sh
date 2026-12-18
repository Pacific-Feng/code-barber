#!/usr/bin/env bash
# Runs every processor over the logs in a folder.
# usage: OUT_DIR=out ./run.sh <logdir>
set -euo pipefail
logdir=${1:-logs}
OUT_DIR=${OUT_DIR:-out}
here=$(dirname "$0")
for kind in access auth audit; do
    for f in "$logdir"/$kind*.log; do
        [ -e "$f" ] || continue
        bash "$here/scripts/process_$kind.sh" "$f" "$OUT_DIR"
    done
done

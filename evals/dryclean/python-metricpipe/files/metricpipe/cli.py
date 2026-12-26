"""Normalize metric samples.

Reads one JSON object per line from FILE (or stdin) and prints the normalized
samples as JSON lines.
"""
import argparse
import json
import sys

from . import run
from .errors import MetricError


def main(argv=None):
    parser = argparse.ArgumentParser(prog="metricpipe", description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("transform")
    parser.add_argument("file", nargs="?")
    args = parser.parse_args(argv)
    try:
        stream = open(args.file, encoding="utf-8") if args.file else sys.stdin
    except OSError as e:
        print("cannot read " + args.file + ": " + e.strerror, file=sys.stderr)
        return 1
    rows = [json.loads(line) for line in stream if line.strip()]
    try:
        out = run(args.transform, rows)
    except LookupError as e:
        print(e, file=sys.stderr)
        return 2
    except MetricError as e:
        print("error: " + str(e), file=sys.stderr)
        return 3
    for item in out:
        print(json.dumps(item))
    return 0


if __name__ == "__main__":
    sys.exit(main())

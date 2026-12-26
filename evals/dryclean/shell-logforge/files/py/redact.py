"""Masks password=... values in one log line. Exits 3 on an empty password, which means a broken collector."""
import re
import sys

line = sys.argv[1]
if re.search(r"password=(\s|$)", line):
    print("redact: empty password in: " + line.strip(), file=sys.stderr)
    sys.exit(3)
print(re.sub(r"(password=)\S+", r"\1***", line))

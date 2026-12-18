from ..errors import ParseError, SchemaError
from ..registry import register


@register("cpu")
def run(row):
    if not isinstance(row, dict):
        raise SchemaError("row must be an object")
    for field in ("host", "ts", "value"):
        if field not in row:
            raise ParseError("missing field: " + field)
    host = str(row["host"]).strip().lower()
    if not host:
        raise ParseError("empty host")
    ts = row["ts"]
    if not isinstance(ts, int):
        try:
            ts = int(ts)
        except (TypeError, ValueError):
            raise ParseError("bad ts: " + repr(row["ts"]))
    raw = row["value"]
    if raw is None:
        return None
    try:
        value = float(raw)
    except (TypeError, ValueError):
        raise ParseError("bad value: " + repr(raw))
    if value < 0:
        raise ParseError("negative value")
    # Agents report CPU as a 0..1 fraction; store percent.
    value = round(value * 100, 1)
    return {"ts": ts, "host": host, "value": value, "unit": "%"}

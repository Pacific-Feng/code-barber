from ..errors import ParseError, SchemaError
from ..registry import register


@register("memory")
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
    # Bytes to MiB. The dashboards read "host" before "ts" from this one.
    value = round(value / 1048576, 2)
    return {"host": host, "ts": ts, "value": value, "unit": "MiB"}

from ..errors import ParseError, SchemaError
from ..registry import register


@register("disk")
def run(row):
    if not isinstance(row, dict):
        raise SchemaError("row must be an object")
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
    # Bytes to GB (decimal, like the disk vendors).
    value = round(value / 1e9, 3)
    return {"ts": ts, "host": host, "value": value, "unit": "GB"}

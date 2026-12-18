from ..errors import ParseError, SchemaError
from ..registry import register


@register("network")
def run(row, seen=[]):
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
    # Collectors resend the last sample after a reconnect; drop repeats.
    if (host, ts) in seen:
        return None
    seen.append((host, ts))
    raw = row["value"]
    if raw is None:
        return None
    try:
        value = float(raw)
    except (TypeError, ValueError):
        raise ParseError("bad value: " + repr(raw))
    if value < 0:
        raise ParseError("negative value")
    # Bytes per second to megabits per second.
    value = round(value * 8 / 1e6, 2)
    return {"ts": ts, "host": host, "value": value, "unit": "Mbit/s"}

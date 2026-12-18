from ..errors import ParseError


def run(row):
    if "metric" not in row:
        raise ParseError("missing field: metric")
    return {"metric": str(row["metric"]), "value": row.get("value")}

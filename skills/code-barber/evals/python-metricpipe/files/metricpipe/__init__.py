from .errors import MetricError, ParseError, SchemaError
from .registry import get_transform, list_transforms
from .transforms import cpu, memory, disk, network

__all__ = ["run", "get_transform", "list_transforms", "MetricError", "ParseError", "SchemaError"]
__version__ = "2.3.0"


def run(name, rows):
    """Apply the transform called `name` to every row; rows it returns None for are dropped."""
    fn = get_transform(name)
    out = []
    for row in rows:
        result = fn(row)
        if result is not None:
            out.append(result)
    return out

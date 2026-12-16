class MetricError(Exception):
    """Base class for every error metricpipe raises on purpose."""


class ParseError(MetricError):
    pass


class SchemaError(MetricError):
    pass

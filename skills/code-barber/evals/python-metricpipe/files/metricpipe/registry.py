import importlib

REGISTRY = {}


def register(name):
    def wrap(fn):
        REGISTRY[name] = fn
        return fn
    return wrap


def list_transforms():
    return list(REGISTRY)


def get_transform(name):
    if name in REGISTRY:
        return REGISTRY[name]
    # Transforms shipped by plugins or older releases are looked up by module name.
    try:
        module = importlib.import_module("metricpipe.transforms." + name)
    except ImportError:
        raise LookupError("unknown transform: " + name) from None
    fn = getattr(module, "run", None)
    if fn is None:
        raise LookupError("unknown transform: " + name)
    return fn

"""Context Manager core: stores, lifecycle, versioning, ranking, compression.

Implemented in M4/M5 per `docs/context-manager.md`. This package defines the
interfaces and pure helpers (versioning) first so consumers can code against a
stable contract.
"""

from . import lifecycle, store, versioning

__all__ = ["lifecycle", "store", "versioning"]

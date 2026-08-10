"""Context Manager Agent — single source of truth for AutoPilot context.

Orchestration only. This agent never plans, codes, or owns business logic; it
provides identical structured context to every model and agent, in every mode
(cloud, local, hybrid).
"""

from .api import ContextManager
from .models import (
    ContextBundle,
    ContextItem,
    ContextRequest,
    MemoryTier,
    ModelInfo,
    PriorityClass,
    ProviderInfo,
    SnapshotRef,
)

__all__ = [
    "ContextBundle",
    "ContextItem",
    "ContextManager",
    "ContextRequest",
    "MemoryTier",
    "ModelInfo",
    "PriorityClass",
    "ProviderInfo",
    "SnapshotRef",
]

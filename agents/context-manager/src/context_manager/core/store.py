"""Storage layer separation.

Each responsibility gets its own store; responsibilities are never mixed.
Concrete SQLite implementations land in M4/M5 — these are the contracts.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from ..models import ContextItem, MemoryTier, SnapshotRef


class Store(ABC):
    """Base key-value store contract."""

    @abstractmethod
    def get(self, key: str) -> Any: ...

    @abstractmethod
    def put(self, key: str, value: Any) -> None: ...

    @abstractmethod
    def delete(self, key: str) -> None: ...


class SessionStore(Store):
    """Ephemeral per-session context. Cleared when the session ends."""

    @abstractmethod
    def snapshot(self, session_id: str) -> list[ContextItem]: ...


class ProjectStore(Store):
    """Project facts indexed once, updated incrementally (never re-scanned)."""


class MemoryStore(Store):
    """Short/medium/long-term memory tiers with retention and pruning."""

    @abstractmethod
    def remember(self, item: ContextItem, tier: MemoryTier) -> None: ...

    @abstractmethod
    def recall(self, query: str, tier: MemoryTier | None = None) -> list[ContextItem]: ...


class SnapshotStore(Store):
    """Versioned snapshots with parent/delta/checksum and rollback."""

    @abstractmethod
    def latest(self, session_id: str) -> SnapshotRef | None: ...


class EmbeddingStore(Store):
    """Vectors for semantic retrieval (e.g. Ollama /api/embed)."""

    @abstractmethod
    def search(self, vector: list[float], k: int = 8) -> list[ContextItem]: ...


class CacheStore(Store):
    """Retrieval/index caches. Cleared via clear_cache; never persisted."""

    @abstractmethod
    def ttl(self, key: str, seconds: int) -> Any: ...

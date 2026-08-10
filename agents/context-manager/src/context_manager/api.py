"""Public orchestration interface.

Every model and every agent requests context through this interface. There is
no direct context management on the model side and no direct
agent-to-agent communication.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from .models import ContextBundle, ContextItem, ContextRequest, SnapshotRef


class ContextManager(ABC):
    """Single source of truth for all context. No business logic."""

    @abstractmethod
    def get_context(self, request: ContextRequest) -> ContextBundle:
        """Build the ranked, compressed bundle for one turn."""

    @abstractmethod
    def build_prompt(self, request: ContextRequest, bundle: ContextBundle) -> str:
        """Compose the system prompt from a bundle (system + task + plan + priorities)."""

    @abstractmethod
    def create_snapshot(self, session_id: str, reason: str, trace_id: str = "") -> SnapshotRef:
        """Capture a versioned snapshot before builds, refactors, large edits, or switches."""

    @abstractmethod
    def restore_snapshot(self, snapshot: SnapshotRef) -> ContextBundle:
        """Recover a session from a snapshot (model/agent crash, rollback)."""

    @abstractmethod
    def compress(self, session_id: str, budget_tokens: int) -> list[ContextItem]:
        """Compress conversation, code, plan, and reasoning into digests within budget."""

    @abstractmethod
    def rank(self, items: list[ContextItem], request: ContextRequest) -> list[ContextItem]:
        """Score items by recency, importance, dependency, focus, and agent request."""

    @abstractmethod
    def merge(self, session_id: str, items: list[ContextItem]) -> ContextBundle:
        """Deduplicate, merge, and assemble items into a bundle."""

    @abstractmethod
    def sync(self, session_id: str, delta: dict[str, Any]) -> None:
        """Live multi-agent synchronization with conflict detection and merge."""

    @abstractmethod
    def handoff(self, *, session_id: str, from_model: str, to_model: str, trace_id: str = "") -> SnapshotRef:
        """Snapshot before a model/provider switch so the next model continues exactly where the previous stopped."""

    @abstractmethod
    def validate(self, session_id: str) -> list[str]:
        """Report missing files, broken references, deleted symbols, invalid plans, stale summaries."""

    @abstractmethod
    def update(self, session_id: str, event: dict[str, Any]) -> None:
        """Incrementally apply a session event (message, tool, file, terminal, git)."""

    @abstractmethod
    def invalidate(self, session_id: str, item_ids: list[str]) -> None:
        """Mark context items stale so they are pruned on the next retrieval."""

    @abstractmethod
    def clear_cache(self, session_id: str) -> None:
        """Clear retrieval/index caches without touching persisted memory."""

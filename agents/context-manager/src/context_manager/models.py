"""Canonical data models for the Context Manager Agent."""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class MemoryTier(str, Enum):
    """Layered memory with independent retention and privacy rules."""

    EPHEMERAL = "ephemeral"
    SESSION = "session"
    PROJECT = "project"
    PERSISTENT = "persistent"


class PriorityClass(str, Enum):
    """Priority order applied when fitting context into a token budget."""

    SYSTEM = "system"
    CURRENT_TASK = "current_task"
    CURRENT_FILES = "current_files"
    IMPLEMENTATION_PLAN = "implementation_plan"
    RECENT_EDITS = "recent_edits"
    ARCHITECTURE = "architecture"
    CONVERSATION = "conversation"
    MEMORY = "memory"
    HISTORY = "history"


@dataclass(frozen=True)
class ContextItem:
    """A single ranked, deduplicated, versioned piece of context."""

    id: str
    kind: str  # conversation | code | project | plan | execution | tool | retrieval | memory | model
    content: str
    priority: PriorityClass
    score: float = 0.0
    checksum: str = ""
    timestamp_ms: int = 0
    meta: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class ContextBundle:
    """The payload lowered into a model request for one turn."""

    session_id: str
    items: list[ContextItem]
    system_prompt: str
    history: list[dict[str, Any]]
    provider_id: str = ""
    model_id: str = ""
    trace_id: str = ""
    checksum: str = ""


@dataclass(frozen=True)
class SnapshotRef:
    """A versioned, checksummed context snapshot with optional parent/delta."""

    id: str
    timestamp_ms: int
    version: int
    checksum: str
    parent: str | None = None
    delta: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class ProviderInfo:
    """Provider facts used for routing and capability gating."""

    id: str
    kind: str  # cloud | local
    endpoint: str
    capabilities: frozenset[str] = frozenset()
    latency_ms: float = 0.0
    vram_mb: int = 0
    ram_mb: int = 0


@dataclass(frozen=True)
class ModelInfo:
    """Model facts: budget, capabilities, and the provider behind it."""

    id: str
    provider: ProviderInfo
    context_window: int = 0
    max_output: int = 0
    capabilities: frozenset[str] = frozenset()  # vision | tools | reasoning | streaming


@dataclass(frozen=True)
class ContextRequest:
    """Everything the Context Manager needs to build one turn's bundle."""

    session_id: str
    agent: str
    intent: str
    model: ModelInfo
    open_files: list[str] = field(default_factory=list)
    token_budget: int = 0
    trace_id: str = ""

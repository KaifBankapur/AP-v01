"""Context lifecycle: create -> update -> compress -> retrieve -> handoff -> expire."""

from __future__ import annotations

from enum import Enum


class LifecycleState(str, Enum):
    CREATED = "created"
    UPDATED = "updated"
    COMPRESSED = "compressed"
    RETRIEVED = "retrieved"
    HANDED_OFF = "handed_off"
    EXPIRED = "expired"


# Any state is revisited on new events. Snapshots are taken before builds,
# refactors, large edits, agent switches, and model switches. Expiry prunes
# old logs/plans/summaries/retrievals while preserving important memory.
LIFECYCLE = (
    "create -> update -> compress -> retrieve -> handoff -> expire "
    "(any state revisited on new events)"
)

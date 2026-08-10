"""Versioned snapshots: id, timestamp, version, checksum, parent, delta, rollback."""

from __future__ import annotations

import hashlib
import time
from typing import Any

from ..models import SnapshotRef


def checksum(payload: dict[str, Any]) -> str:
    """Stable content checksum for a serializable payload."""
    return hashlib.sha256(repr(payload).encode("utf-8")).hexdigest()


def next_version(parent: SnapshotRef | None) -> int:
    return 0 if parent is None else parent.version + 1


def make_snapshot(session_id: str, payload: dict[str, Any], parent: SnapshotRef | None, reason: str) -> SnapshotRef:
    """Build a snapshot reference with monotonic version and checksum."""
    version = next_version(parent)
    return SnapshotRef(
        id=f"{session_id}:{time.time_ns()}:{version}",
        timestamp_ms=time.time_ns() // 1_000_000,
        version=version,
        checksum=checksum(payload),
        parent=None if parent is None else parent.id,
        delta={"reason": reason},
    )

"""Undo for workflow edits: what each written file held before every edit.

``wp_workflow_edit`` keeps working on one ``<name>.edited.json``, so without
this a bad third edit could only be fixed by starting over. The earlier
versions live in ``.wp-agent/<file>.steps.gz`` beside the file: ComfyUI lists
workflows with a glob that skips dot folders, so they never show up there.

An edit pushes what the file held onto ``undo`` and clears ``redo``; an undo
moves the newest one back and keeps what it replaced in ``redo``. Each step
says what its edit did. ``wrote`` is the hash of what the tools last wrote: a
file that differs was saved by someone else since, and going back would throw
that away, so it is refused until the caller says so (and even then it is
kept for a redo).
"""
from __future__ import annotations

import gzip
import hashlib
import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

FOLDER = ".wp-agent"
#: Steps kept per file, newest first to stay.
MAX_STEPS = 30


class StepError(ValueError):
    """Nothing to go back to, or going back would lose someone's changes."""


def _hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _read(path: Path) -> str | None:
    try:
        # Bytes, so a file's own line ends come back as they were.
        return path.read_bytes().decode("utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def _write(path: Path, data: bytes) -> None:
    """Whole or not at all: a write cut short leaves the old file."""
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name[:40]}-", dir=str(path.parent))
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
        if path.exists():
            os.chmod(tmp, path.stat().st_mode & 0o777)
        else:
            os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


class Steps:
    """The kept versions of one file."""

    def __init__(self, path: Path):
        self.path = path
        self.store = path.parent / FOLDER / f"{path.name}.steps.gz"
        self.undo: list[dict[str, Any]] = []
        self.redo: list[dict[str, Any]] = []
        self.wrote = ""
        try:
            raw = json.loads(gzip.decompress(self.store.read_bytes()))
            self.undo = [s for s in raw["undo"] if isinstance(s.get("text"), str)]
            self.redo = [s for s in raw["redo"] if isinstance(s.get("text"), str)]
            self.wrote = str(raw.get("wrote") or "")
        except (OSError, EOFError, ValueError, KeyError, TypeError, AttributeError):
            pass  # none yet, or unreadable: start over

    def _save(self) -> None:
        self.store.parent.mkdir(exist_ok=True)
        body = {"undo": self.undo[-MAX_STEPS:], "redo": self.redo[-MAX_STEPS:],
                "wrote": self.wrote}
        _write(self.store, gzip.compress(json.dumps(body, ensure_ascii=False).encode("utf-8"), 6))

    def changed_outside(self) -> bool:
        """Someone else saved the file since the tools last wrote it."""
        now = _read(self.path)
        return bool(self.wrote) and now is not None and _hash(now) != self.wrote

    def write(self, text: str, done: list[str], start: str) -> bool:
        """Write an edit's result, keeping what the file held (``start``, the
        text the edit began from, when the file is new). False when the
        earlier version couldn't be kept; the edit itself is written."""
        before = _read(self.path)
        self.undo.append({
            "text": start if before is None else before,
            "done": list(done),
            "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        })
        self.redo = []
        _write(self.path, text.encode("utf-8"))
        self.wrote = _hash(text)
        try:
            self._save()
        except OSError:
            return False
        return True

    def go(self, n: int, *, redo: bool = False, force: bool = False) -> list[list[str]]:
        """Undo (or redo) ``n`` edits; returns what each of them had done."""
        src, dst = (self.redo, self.undo) if redo else (self.undo, self.redo)
        word = "redo" if redo else "undo"
        if not src:
            raise StepError(f"Nothing to {word} for {self.path.name}: "
                            + ("no edit was undone." if redo else
                               "no edit made by wp_workflow_edit is kept for this file."))
        if not 1 <= n <= len(src):
            raise StepError(f"{self.path.name} has {len(src)} step(s) to {word}, not {n}.")
        now = _read(self.path)
        if now is None:
            now = ""
        if self.changed_outside() and not force:
            raise StepError(
                f"{self.path.name} was saved by something else after the last edit (in ComfyUI, "
                f"say), and {word} would take those changes away too. Ask the user; with "
                "force=true it goes ahead, and the version of now is kept for a redo." if not redo
                else f"{self.path.name} was saved by something else since the undo, and a redo "
                "would replace that. Ask the user, or pass force=true.")
        out = []
        for _ in range(n):
            step = src.pop()
            dst.append({**step, "text": now})
            now = step["text"]
            out.append(step["done"])
        _write(self.path, now.encode("utf-8"))
        self.wrote = _hash(now)
        self._save()
        return out

    def listing(self) -> dict[str, Any]:
        def lines(steps: list[dict[str, Any]]) -> list[str]:
            return [f"{i}. {s.get('at', '')}: " + "; ".join(map(str, s["done"]))
                    for i, s in enumerate(reversed(steps), 1)]

        return {"undo": lines(self.undo), "redo": lines(self.redo)}

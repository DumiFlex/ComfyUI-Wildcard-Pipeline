"""What a new version of a library item changes, as lines a person can check.

Paths are written as ``set_part`` and ``edit_module`` take them, so a line can
be turned straight into a correction. Items of a list are matched by id, then
by their text or name: a payload sent back without ids isn't "all new".
"""
from __future__ import annotations

from typing import Any

MAX_LINES = 60
_LABELS = ("value", "name", "var", "label")
#: Kept by the tools; no part of what the user wrote.
_HIDDEN = frozenset({"id", "history", "_uid"})


def label(item: Any, n: int) -> str:
    if isinstance(item, dict):
        for k in _LABELS:
            v = item.get(k)
            if isinstance(v, str) and v.strip() and "/" not in v:
                return v if len(v) <= 40 else f"#{n + 1}"
    return f"#{n + 1}"


def show(v: Any, n: int = 120) -> str:
    import json

    if isinstance(v, dict):
        v = {k: x for k, x in v.items() if k not in _HIDDEN}
    text = json.dumps(v, ensure_ascii=False)
    return text if len(text) <= n else text[:n] + "…"


def _same_item(a: Any, b: Any) -> bool:
    if isinstance(a, dict) and isinstance(b, dict):
        return any(isinstance(a.get(k), str) and a.get(k) and a.get(k) == b.get(k)
                   for k in ("value", "name"))
    if isinstance(a, dict) and isinstance(b, str):
        return bool(b) and a.get("value") == b  # an option sent as its text alone
    return a == b


def pair(old: list[Any], new: list[Any]) -> list[tuple[int | None, int | None]]:
    """Old and new items that are the same one: by id, then by text."""
    left = dict(enumerate(old))
    out: dict[int, int] = {}
    for j, b in enumerate(new):
        if isinstance(b, dict) and b.get("id"):
            i = next((i for i, a in left.items()
                      if isinstance(a, dict) and a.get("id") == b["id"]), None)
            if i is not None:
                out[j] = i
                del left[i]
    for j, b in enumerate(new):
        if j not in out:
            i = next((i for i, a in left.items() if _same_item(a, b)), None)
            if i is not None:
                out[j] = i
                del left[i]
    return [*((i, None) for i in left), *((out.get(j), j) for j in range(len(new)))]


def keep_ids(old: Any, new: Any, key: str) -> None:
    """Give items sent back without an id the one they had: rules, locks and
    toggles elsewhere point at options by id."""
    a = old.get(key) if isinstance(old, dict) else None
    b = new.get(key) if isinstance(new, dict) else None
    if not isinstance(a, list) or not isinstance(b, list):
        return
    for i, j in pair(a, b):
        if i is None or j is None or not isinstance(a[i], dict) or not a[i].get("id"):
            continue
        if isinstance(b[j], str):
            b[j] = {**a[i]}  # "red" sent for the option "red": unchanged
        elif isinstance(b[j], dict) and not b[j].get("id"):
            b[j]["id"] = a[i]["id"]


def _walk(old: Any, new: Any, path: str, out: list[str]) -> None:
    at = path or "it"
    if isinstance(old, dict) and isinstance(new, dict):
        for k in [*old, *(k for k in new if k not in old)]:
            if k in _HIDDEN:
                continue
            here = f"{path}/{k}" if path else str(k)
            if k not in new:
                out.append(f"removed {here} (was {show(old[k])})")
            elif k not in old:
                if new[k] not in (None, "", [], {}):
                    out.append(f"added {here}: {show(new[k])}")
            else:
                _walk(old[k], new[k], here, out)
        return
    if isinstance(old, list) and isinstance(new, list):
        pairs = pair(old, new)
        for i, j in pairs:
            if j is None and i is not None:
                out.append(f"removed {at}/{label(old[i], i)}"
                           + (f" (was {show(old[i])})" if isinstance(old[i], dict) else ""))
            elif i is None and j is not None:
                out.append(f"added to {at}: {show(new[j])}")
            elif i is not None and j is not None:
                _walk(old[i], new[j], f"{at}/{label(old[i], i)}", out)
        kept = [i for i, j in pairs if i is not None and j is not None]
        if kept != sorted(kept):
            out.append(f"new order in {at}")
        return
    if old != new:
        out.append(f"{at}: {show(old)} → {show(new)}")


def payload(old: Any, new: Any) -> list[str]:
    out: list[str] = []
    _walk(old, new, "", out)
    return out


def capped(lines: list[str]) -> list[str]:
    return lines if len(lines) <= MAX_LINES else \
        [*lines[:MAX_LINES], f"… {len(lines) - MAX_LINES} more changes"]

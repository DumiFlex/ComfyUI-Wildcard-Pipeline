"""The two copies ComfyUI saves of a node's widget values.

A saved node holds its values by position (``widgets_values``) and by name
(``widgets_values_named``, since frontend 1.49). ComfyUI writes both from the
same widgets, so they only differ after something else wrote the file. Which
one counts then: since frontend 1.61.1 the canvas opens the BY-NAME copy
(setting *Restore widget values by name*, on by default); older frontends
opened the by-position one. What the canvas opens is also what it runs.

So every reader here takes the by-name copy and falls back to the position
only for a value the names don't hold, and nothing writes a widget whose
copies differ until someone says which one is right (``use_copy``):
picking one silently is how an edit loses rows.
"""
from __future__ import annotations

import json
from typing import Any

BY_NAME, BY_POSITION = "by_name", "by_position"
#: Lists inside a widget's JSON whose entries have a name worth telling.
_LISTS = ("modules", "rows", "bundles")
_MISSING = object()


def by_position(values: Any, widgets: tuple[str, ...]) -> dict[str, Any]:
    """``widgets_values`` by widget name (a dict form is taken as is)."""
    if isinstance(values, dict):
        return dict(values)
    if not isinstance(values, list):
        return {}
    return {name: values[i] for i, name in enumerate(widgets) if i < len(values)}


def named_values(values: Any, named: Any, widgets: tuple[str, ...]) -> dict[str, Any]:
    """A node's widget values by name, as the canvas opens them."""
    out = by_position(values, widgets)
    if isinstance(named, dict):
        out.update({k: v for k, v in named.items() if k in widgets or k in out})
    return out


def value_list(values: Any, named: Any) -> list[Any]:
    """A node's values in order when its widget names aren't known (a node
    from another pack), by name when that copy has them all."""
    plain = list(values.values()) if isinstance(values, dict) else values
    plain = plain if isinstance(plain, list) else []
    if isinstance(named, dict) and len(named) >= len(plain):
        return list(named.values())
    return list(plain)


def _parsed(value: Any) -> Any:
    if isinstance(value, str) and value.strip()[:1] in ("{", "["):
        try:
            return json.loads(value)
        except ValueError:
            return value
    return value


def _entry_name(entry: dict[str, Any]) -> str:
    meta = entry.get("meta")
    name = (meta.get("name") if isinstance(meta, dict) else None) or entry.get("name")
    return str(name or entry.get("binding") or entry.get("id") or entry.get("_uid") or "?")


def _names(entries: list[dict[str, Any]], most: int = 8) -> str:
    shown = ", ".join(_entry_name(e) for e in entries[:most])
    return shown + (f" and {len(entries) - most} more" if len(entries) > most else "")


def compare(a: Any, b: Any, a_name: str = "the by-name copy",
            b_name: str = "the by-position copy") -> list[str]:
    """What differs between two values of one widget, in words."""
    a, b = _parsed(a), _parsed(b)
    if a == b:
        return []
    if not (isinstance(a, dict) and isinstance(b, dict)):
        return [f"{a_name} has {_short(a)}, {b_name} has {_short(b)}"]
    out: list[str] = []
    for key in _LISTS:
        la, lb = a.get(key) or [], b.get(key) or []
        if la == lb or not isinstance(la, list) or not isinstance(lb, list):
            continue
        ea = {_key(e): e for e in la if isinstance(e, dict)}
        eb = {_key(e): e for e in lb if isinstance(e, dict)}
        word = "rows" if key != "bundles" else "bundles"
        only_a = [e for k, e in ea.items() if k not in eb]
        only_b = [e for k, e in eb.items() if k not in ea]
        changed = [e for k, e in ea.items() if k in eb and eb[k] != e]
        if len(la) != len(lb) or only_a or only_b:
            out.append(f"{a_name} has {len(la)} {word}, {b_name} has {len(lb)}")
        if only_a:
            out.append(f"only in {a_name}: {_names(only_a)}")
        if only_b:
            out.append(f"only in {b_name}: {_names(only_b)}")
        if changed:
            out.append(f"different in the two: {_names(changed)}")
        if not (only_a or only_b or changed or len(la) != len(lb)):
            out.append(f"the same {word} in another order")
    rest = sorted(k for k in {*a, *b} if k not in _LISTS and a.get(k) != b.get(k))
    for key in rest[:6]:
        out.append(f"{key}: {_short(a.get(key))} in {a_name}, {_short(b.get(key))} in {b_name}")
    return out or [f"{a_name} and {b_name} are written differently"]


def _key(entry: dict[str, Any]) -> str:
    return str(entry.get("_uid") or entry.get("id") or _entry_name(entry))


def _short(v: Any, most: int = 60) -> str:
    text = v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)
    return repr(text[:most] + "…") if len(text) > most else repr(text)


def differences(values: Any, named: Any, widgets: tuple[str, ...]) -> dict[str, list[str]]:
    """Widget name → how its two saved copies differ ({} when they agree)."""
    if not isinstance(named, dict):
        return {}
    pos = by_position(values, widgets)
    out: dict[str, list[str]] = {}
    for name in widgets:
        a, b = named.get(name, _MISSING), pos.get(name, _MISSING)
        if b is _MISSING:
            continue  # an older save: the names hold more, nothing to lose
        if a is _MISSING:
            if isinstance(_parsed(b), (dict, list)) and _parsed(b):  # it opens the widget's default
                out[name] = ["the by-name copy has no value for it, so ComfyUI opens it empty; "
                             f"the by-position copy has {_short(b)}"]
            continue
        diff = compare(a, b)
        if diff:
            out[name] = diff
    return out

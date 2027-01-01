"""The icon names a row may carry, and the closest real one to a wrong name.

``icons.json`` is the wp-kit's ``PI_ICONS`` (PrimeIcons names without
``pi-``); ``src/manager/__tests__/agent-icons.test.ts`` fails when the kit's
list moves on. A name that isn't in it draws an empty gap on the node, with
no error anywhere, so edits refuse one and the check warns about it.
"""
from __future__ import annotations

import json
from difflib import get_close_matches
from functools import lru_cache
from pathlib import Path
from typing import Any

#: The widget that holds a node's rows, by node type.
ROW_WIDGETS: dict[str, str] = {
    "WP_Toggles": "wp_toggles",
    "WP_Slider": "wp_sliders",
    "WP_Slider2D": "wp_sliders",
    "WP_Slider3D": "wp_sliders",
    "WP_Seeds": "wp_seeds",
    "WP_ContextInjector": "wp_rows",
}

#: Useful ones by what they stand for; the guide card shows these first.
GROUPS: dict[str, tuple[str, ...]] = {
    "people": ("user", "users", "face-smile", "heart", "star", "eye", "crown", "id-card"),
    "look": ("palette", "pencil", "sliders-h", "camera", "image", "images", "sparkles", "sun",
             "moon", "lightbulb"),
    "place": ("home", "building", "map", "map-marker", "globe", "compass", "car", "cloud"),
    "structure": ("box", "folder", "book", "tag", "tags", "list", "sitemap", "th-large"),
    "signals": ("bolt", "flag", "bell", "shield", "lock", "wrench", "filter", "cog",
                "info-circle", "ban"),
}

#: Words people look for that PrimeIcons has under another name.
LIKE: dict[str, tuple[str, ...]] = {
    "magic": ("sparkles",), "wand": ("sparkles",), "effect": ("sparkles",),
    "brush": ("palette", "pencil"), "paint": ("palette",), "art": ("palette",),
    "person": ("user",), "people": ("users",), "face": ("face-smile",), "mask": ("eye-slash",),
    "clothes": ("shopping-bag",), "shirt": ("shopping-bag",), "outfit": ("shopping-bag",),
    "weather": ("cloud", "sun"), "rain": ("cloud",), "snow": ("cloud",), "night": ("moon",),
    "day": ("sun",), "fire": ("bolt",), "light": ("lightbulb", "sun"), "lamp": ("lightbulb",),
    "dice": ("refresh",), "random": ("refresh",), "settings": ("cog",), "gear": ("cog",),
    "photo": ("camera", "image"), "picture": ("image",), "house": ("home",),
    "place": ("map-marker",), "location": ("map-marker",), "world": ("globe",),
    "tree": ("sitemap",), "text": ("align-left",), "music": ("volume-up",),
    "sound": ("volume-up",), "delete": ("trash",), "warning": ("exclamation-triangle",),
    "gift": ("gift",), "size": ("arrows-h",), "love": ("heart",),
}


@lru_cache(maxsize=1)
def icon_names() -> frozenset[str]:
    return frozenset(json.loads(Path(__file__).with_name("icons.json").read_text("utf-8")))


def clean(name: str) -> str:
    """``pi pi-user`` / ``pi-user`` / ``User`` → ``user``."""
    return name.strip().lower().split(" ")[-1].removeprefix("pi-")


def suggestions(name: str) -> list[str]:
    key, real = clean(name), icon_names()
    out = [i for word in key.replace("_", "-").split("-") for i in LIKE.get(word, ())]
    out += get_close_matches(key, sorted(real), n=3, cutoff=0.7)
    return [i for i in dict.fromkeys(out) if i in real][:4]


def suggest(name: str) -> str:
    """`` like 'sparkles'`` or nothing, to put after "a real name"."""
    close = suggestions(name)
    return " like " + " or ".join(repr(i) for i in close) if close else ""


def rows_of(node_type: str, values: dict[str, Any]) -> list[dict[str, Any]]:
    """The row objects a node's widget holds ([] when there are none)."""
    raw = values.get(ROW_WIDGETS.get(node_type, ""))
    if isinstance(raw, str):
        try:
            raw = json.loads(raw) if raw.strip() else {}
        except ValueError:
            return []
    rows = raw.get("rows") if isinstance(raw, dict) else raw
    return [r for r in rows if isinstance(r, dict)] if isinstance(rows, list) else []


def unknown_icons(node_type: str, values: dict[str, Any]) -> list[tuple[str, str]]:
    """(row name, icon) of every row whose icon doesn't exist."""
    real = icon_names()
    return [
        (str(r.get("name") or r.get("id") or "?"), r["icon"])
        for r in rows_of(node_type, values)
        if isinstance(r.get("icon"), str) and r["icon"].strip()
        and r["icon"].strip().removeprefix("pi-") not in real
    ]


def card_text() -> str:
    shown = "; ".join(f"{k}: {', '.join(v)}" for k, v in GROUPS.items())
    return (
        "A row's or group's icon is a PrimeIcons name without 'pi-' (\"sparkles\", not "
        "\"pi-sparkles\"). A name that isn't in this list draws nothing, so edits refuse it. "
        f"Common ones: {shown}. All of them: {', '.join(sorted(icon_names()))}."
    )

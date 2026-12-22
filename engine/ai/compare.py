"""What the chat's proposed changes do to one prompt: the same items run on
the same seed as they are now and with the changes in, for the review
window's "What it does to a prompt".

No model call and nothing saved: the changes come from the browser (what
Apply would write, unticked options left out), are laid over copies of the
library's rows, and both versions run on the real engine.
"""
from __future__ import annotations

import copy
import json
import re
from typing import Any

from engine.ai import text_items
from engine.ai.chat import Library
from engine.ai.pack import ref_catalog, render

#: Changes one comparison takes, and items it runs at most.
MAX_CHANGES = 60
MAX_ITEMS = 40
#: Wildcards that nest a changed one, run with it at most.
MAX_READERS = 3
#: Seeds looked through for one the changes show on.
TRIES = 60
MAX_SEED = 2**31

_ID = re.compile(r"^[0-9a-f]{8}$")
_KINDS = ("module", "bundle", "template")
_FIELDS = ("name", "payload", "children", "template_string", "negative_template")


class CompareError(ValueError):
    """The request can't be compared; the message is for the user."""


def clean_changes(raw: Any) -> list[dict[str, Any]]:
    """The changes a request carries: ``{kind, id, type?, body, was?}`` each,
    only the fields that change what an item writes. ``was`` is the item as
    an open editor holds it, when that isn't the saved row."""
    if not isinstance(raw, list) or not raw:
        raise CompareError("nothing to compare")
    out = []
    for x in raw[:MAX_CHANGES]:
        if not isinstance(x, dict) or x.get("kind") not in _KINDS \
                or not isinstance(x.get("body"), dict):
            raise CompareError("a change needs a kind and a body")
        if not isinstance(x.get("id"), str) or not _ID.match(x["id"]):
            raise CompareError("a change needs the item's id")
        out.append({"kind": x["kind"], "id": x["id"], "type": str(x.get("type") or ""),
                    "body": _fields(x["body"]), "was": _fields(x.get("was") or {})})
    return out


def _fields(raw: Any) -> dict[str, Any]:
    body = {k: raw[k] for k in _FIELDS if k in raw} if isinstance(raw, dict) else {}
    if not isinstance(body.get("payload", {}), dict) \
            or not isinstance(body.get("children", []), list) \
            or any(not isinstance(body.get(k, ""), str)
                   for k in ("name", "template_string", "negative_template")):
        raise CompareError("a change has a field of the wrong shape")
    return body


def _with(rows: list[dict[str, Any]], changes: list[dict[str, Any]],
          kind: str) -> list[dict[str, Any]]:
    """``rows`` with the changes of one kind laid over them, in order; a
    change to an item that isn't there is a new item."""
    by_id = {r["id"]: r for r in rows}
    for c in changes:
        if c["kind"] != kind:
            continue
        old = by_id.get(c["id"])
        if old is None:
            old = {"id": c["id"], "name": "", "type": c["type"]}
        by_id[c["id"]] = {**old, **copy.deepcopy(c["body"])}
    return list(by_id.values())


def _template_vars(t: dict[str, Any]) -> list[str]:
    return text_items.reads(f"{t.get('template_string') or ''} {t.get('negative_template') or ''}")


def _sets(lib: Library, item_id: str) -> set[str]:
    if item_id in lib.modules:
        return lib._sets(lib.modules[item_id])
    out: set[str] = set()
    for c in (lib.bundles.get(item_id) or {}).get("children") or []:
        if isinstance(c, dict) and isinstance(c.get("payload"), dict):
            out |= lib._sets(c)
    return out


def _writer(lib: Library, var: str) -> dict[str, Any] | None:
    """The one library item that sets ``var``; None when none or several do
    (which one runs is not ours to guess)."""
    found = [m for m in lib.modules.values()
             if m.get("type") != "constraint" and var in lib._sets(m)]
    return found[0] if len(found) == 1 else None


def _reach(lib: Library, wanted: list[str]) -> set[str]:
    """Each wanted variable and what the items that set them read, all the
    way down: `$look` reaches `$outfit` through the combine that makes it."""
    seen: set[str] = set()
    todo = list(wanted)
    while todo:
        var = todo.pop()
        if var in seen:
            continue
        seen.add(var)
        w = _writer(lib, var)
        if w is not None:
            todo += lib._reads(w)
    return seen


def _pick_template(lib: Library, changed: list[str], sets: set[str]) -> dict[str, Any] | None:
    """The prompt template to read the result through: a changed one, else
    the one that prints most of what the changed items set."""
    for i in changed:
        if i in lib.templates:
            return lib.templates[i]
    best, score = None, 0
    for t in lib.templates.values():
        hits = len(sets & _reach(lib, _template_vars(t)))
        if hits > score:
            best, score = t, hits
    return best


def _add_writers(lib: Library, ids: list[str], wanted: list[str]) -> list[str]:
    """``ids`` with the items that set each wanted variable, and what those
    read, when nothing on the stack sets it already."""
    out = list(ids)
    have: set[str] = set().union(*(_sets(lib, i) for i in out))
    for i in ids:
        if i in lib.modules:
            wanted = [*wanted, *lib._reads(lib.modules[i])]
    todo, seen = list(wanted), set()
    while todo:
        var = todo.pop(0)
        if var in seen:
            continue
        seen.add(var)
        w = _writer(lib, var) if var not in have else None
        if w is not None:
            out.append(w["id"])
            have |= _sets(lib, w["id"])
            todo += lib._reads(w)
    return out


def _add_readers(lib: Library, ids: list[str], printed: set[str]) -> list[str]:
    """``ids`` with the wildcards that nest a changed one (`@{id}`) whose own
    variable nothing prints: the change only shows through them."""
    out = list(ids)
    for i in ids:
        row = lib.modules.get(i)
        if row is None or row.get("type") != "wildcard" or lib._sets(row) & printed:
            continue
        mark = "@{" + i
        out += [m["id"] for m in lib.modules.values()
                if m["id"] not in out and m.get("type") in ("wildcard", "combine")
                and mark in json.dumps(m.get("payload") or {})][:MAX_READERS]
    return out


def _choose(lib: Library, changes: list[dict[str, Any]],
            ) -> tuple[list[str], dict[str, Any] | None]:
    """The items to run, in run order, and the template to print them with."""
    changed = list(dict.fromkeys(c["id"] for c in changes))
    ids = [i for i in changed if i in lib.modules or i in lib.bundles]
    # A constraint shows on its source and target; it sets nothing itself.
    ids, _ = lib.with_needs(ids)
    template = _pick_template(lib, changed, set().union(*(_sets(lib, i) for i in ids)))
    ids = _add_readers(lib, ids, _reach(lib, _template_vars(template)) if template else set())
    if template is None:
        template = _pick_template(lib, [], set().union(*(_sets(lib, i) for i in ids)))
    ids = _add_writers(lib, ids, _template_vars(template) if template else [])
    ids = list(dict.fromkeys(ids))[:MAX_ITEMS]
    bundles = [i for i in ids if i in lib.bundles]
    modules = [{**lib.modules[i], "type": lib.modules[i].get("type") or ""}
               for i in ids if i in lib.modules]
    return bundles + [m["id"] for m in lib._order(modules)], template


def shown_vars(lib: Library, ids: list[str]) -> list[str]:
    """What prints when no template reads the items: each variable they set,
    in run order, without the ones another item reads for its own text."""
    out: list[str] = []
    for i in ids:
        out += sorted(_sets(lib, i) - set(out))
    read = {v for i in ids if i in lib.modules and lib.modules[i].get("type") == "combine"
            for v in lib._reads(lib.modules[i])}
    return [v for v in out if v not in read] or out


class Side:
    """One version of the library, ready to run on any seed."""

    def __init__(self, lib: Library, ids: list[str], template: dict[str, Any] | None,
                 shown: list[str]) -> None:
        # Every id, also the ones this side doesn't have yet: an item keeps
        # its place, so both sides roll the same picks for what didn't change.
        self.modules, _ = lib._stack(ids, False)
        rows = [m for m in lib.modules.values() if m.get("type") == "wildcard"]
        rows += [m for m in self.modules if m.get("type") == "wildcard"]
        self.catalog = ref_catalog(self.modules, rows)
        self.text = str((template or {}).get("template_string") or "")
        self.negative = str((template or {}).get("negative_template") or "")
        self.shown = shown if template is None else []

    def run(self, seed: int, ctx: dict[str, Any] | None = None) -> dict[str, Any]:
        from engine.pipeline import PipelineEngine

        return PipelineEngine().run(copy.deepcopy(self.modules),
                                    ctx={**(ctx or {}), "__wp_catalog__": self.catalog}, seed=seed)

    def prompt(self, seed: int) -> dict[str, str]:
        ctx = self.run(seed)
        text = self.text
        if self.shown:
            text = ", ".join(f"${v}" for v in self.shown if str(ctx.get(v) or "").strip())
        prompt, negative = render(text, self.negative, ctx)
        return {"prompt": prompt, "negative": negative}


def compare(modules: list[dict[str, Any]], bundles: list[dict[str, Any]],
            templates: list[dict[str, Any]], changes: list[dict[str, Any]],
            start: int = 1, focus: str = "") -> dict[str, Any]:
    """One prompt before and after ``changes``, on the first seed from
    ``start`` where the two differ (``same`` when none of them does).

    ``focus`` is the item whose change the user is looking at: a seed where
    that change itself shows is better than one where only the others do (a
    new rule for "sleet" next to the card that adds "sleet").
    ``now`` is None when everything that runs is new."""
    def library(part: list[dict[str, Any]]) -> Library:
        return Library(_with(modules, part, "module"), _with(bundles, part, "bundle"), [],
                       _with(templates, part, "template"))

    drafts = [{**c, "body": c["was"]} for c in changes if c["was"]]
    after = library(changes)
    ids, template = _choose(after, changes)
    if not ids:
        raise CompareError("these changes don't write any prompt text")
    tid = template["id"] if template is not None else ""
    new_side = Side(after, ids, template, shown_vars(after, ids))

    def earlier(lib: Library) -> Side | None:
        have = [i for i in ids if i in lib.modules or i in lib.bundles]
        if not have or (tid and tid not in lib.templates):
            return None
        return Side(lib, ids, lib.templates.get(tid), shown_vars(lib, have))

    old_side = earlier(library(drafts))
    others = [c for c in changes if c["id"] != focus]
    rest = earlier(library([*drafts, *others])) if others and len(others) < len(changes) else None
    found: tuple[int, dict[str, str] | None, dict[str, str]] | None = None
    first: tuple[int, dict[str, str] | None, dict[str, str]] | None = None
    for seed in range(start, start + TRIES):
        b = new_side.prompt(seed)
        a = old_side.prompt(seed) if old_side else None
        first = first or (seed, a, b)
        if a != b:
            found = found or (seed, a, b)
            if rest is None or rest.prompt(seed) != b:
                return _result(seed, a, b, template, after, ids, same=False)
    if found is not None:
        return _result(*found, template, after, ids, same=False)
    assert first is not None
    return _result(*first, template, after, ids, same=True)


def _result(seed: int, a: dict[str, str] | None, b: dict[str, str],
            template: dict[str, Any] | None, lib: Library, ids: list[str],
            *, same: bool) -> dict[str, Any]:
    names = [str((lib.modules.get(i) or lib.bundles.get(i) or {}).get("name") or "") for i in ids]
    return {"seed": seed, "now": a, "with": b, "same": same,
            "template": str((template or {}).get("name") or ""), "items": names,
            "tried": TRIES if same else 0}

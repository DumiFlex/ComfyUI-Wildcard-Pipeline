"""Old problems put right in one operation: ``repair`` and ``relink``.

A script or a hand edit that copies rows leaves things no single edit can
name any more: two bundles with one ``_uid``, rows of a bundle that's gone,
tags an option uses but the wildcard doesn't list. ``repair`` puts those
right the way the canvas would have made them:

- copied rows and bundles get their own ids, and each bundle frames its own
  rows again (``bundle_origin`` decides, as on the canvas);
- tags that options use are listed, an empty pick holds no text or tags, and
  options, values and rules get ids of their own.

Library ids never change, so constraints and ``@{…}`` stay linked; rows never
move, so the run order stays. Where a rule can mean one copy or all of them
it asks (``picks``) instead of guessing, and it says what it couldn't do.

``relink`` points every constraint and ``@{…}`` from one wildcard to another.
"""
from __future__ import annotations

import copy
import json
import re
from collections import Counter
from collections.abc import Iterator
from typing import Any

from wp_agent import edit as E
from wp_agent.edit import EditError

Row = dict[str, Any]


def _name(m: Row) -> str:
    return E._row_name(m)


def _list(names: list[str], most: int = 6) -> str:
    return ", ".join(names[:most]) + (f" and {len(names) - most} more" if len(names) > most else "")


def _s(n: int, one: str) -> str:
    return f"{n} {one}{'' if n == 1 else 's'}"


# ── bundles ──────────────────────────────────────────────────────────────


def _runs(idx: list[int]) -> list[list[int]]:
    """Row numbers cut where one is missing."""
    out: list[list[int]] = []
    for i in idx:
        if out and i == out[-1][-1] + 1:
            out[-1].append(i)
        else:
            out.append([i])
    return out


class Frames:
    """One Context's bundles, put right from what its rows say."""

    def __init__(self, mods: list[Row], bundles: list[Row], taken: set[str]):
        self.mods, self.bundles, self.taken = mods, bundles, taken
        self.said: list[str] = []
        self.left: list[str] = []

    # lookups
    def _range(self, b: Row) -> list[int]:
        s, e = b.get("start_idx"), b.get("end_idx")
        ok = isinstance(s, int) and isinstance(e, int) and 0 <= s <= e < len(self.mods)
        return list(range(s, e + 1)) if ok else []  # type: ignore[operator,arg-type]

    def _by_uid(self) -> dict[str, Row]:
        out: dict[str, Row] = {}
        for b in self.bundles:
            out.setdefault(str(b["_uid"]), b)
        return out

    def _root(self, uid: Any) -> str | None:
        """The outermost bundle a bundle id belongs to, or None."""
        by, seen = self._by_uid(), set()
        here = str(uid) if uid else ""
        if here not in by:
            return None
        while here not in seen:
            seen.add(here)
            up = str(by[here].get("parent_uid") or "")
            if up not in by:
                break
            here = up
        return here

    def _between(self, run: list[int]) -> str | None:
        """The outer bundle the rows right before and right after share."""
        before = self._root(self.mods[run[0] - 1].get("bundle_origin")) if run[0] else None
        last = run[-1] + 1
        after = self._root(self.mods[last].get("bundle_origin")) if last < len(self.mods) else None
        return before if before and before == after else None

    def _put(self, i: int, uid: str | None) -> None:
        if uid:
            self.mods[i]["bundle_origin"] = uid
        else:
            self.mods[i].pop("bundle_origin", None)

    # steps
    def fix(self) -> None:
        self._name_all()
        self._loops()
        self._inner_like_outer()
        for inner in (False, True):
            for uid in list(dict.fromkeys(str(b["_uid"]) for b in self.bundles)):
                if bool(self._by_uid().get(uid, {}).get("parent_uid")) == inner:
                    self._copies(uid)
        self._strays()
        self._parents()
        self._displaced()
        self._ranges()

    def _name_all(self) -> None:
        known = {str(b["_uid"]) for b in self.bundles if b.get("_uid")}
        for b in self.bundles:
            if isinstance(b.get("_uid"), str) and b["_uid"]:
                continue
            b["_uid"] = E._uid(self.taken)
            for i in self._range(b):
                if str(self.mods[i].get("bundle_origin") or "") not in known:
                    self._put(i, b["_uid"])
            self.said.append(f"bundle {b.get('name')!r} got an id")

    def _loops(self) -> None:
        """A bundle inside itself, or inside its own child: the largest of the
        loop is the outer one."""
        for b in list(self.bundles):
            by, chain = self._by_uid(), [b]
            while (up := by.get(str(chain[-1].get("parent_uid") or ""))) is not None:
                if any(up is x for x in chain):
                    outer = max(chain[next(i for i, x in enumerate(chain) if x is up):],
                                key=lambda x: len(self._range(x)))
                    outer.pop("parent_uid", None)
                    self.said.append(f"bundle {outer.get('name')!r} was inside itself and is "
                                     "an outer bundle now")
                    break
                chain.append(up)

    def _inner_like_outer(self) -> None:
        for b in self.bundles:
            uid, mine = b["_uid"], self._range(b)
            around = any(
                o is not b and o["_uid"] == uid and len(self._range(o)) > len(mine) > 0
                and set(mine) < set(self._range(o)) for o in self.bundles)
            if b.get("parent_uid") != uid and not around:
                continue
            b["_uid"] = E._uid(self.taken)
            b["parent_uid"] = uid
            for i in mine:
                if self.mods[i].get("bundle_origin") == uid:
                    self._put(i, b["_uid"])
            self.said.append(f"sub-bundle {b.get('name')!r} had its outer bundle's id and got its "
                             "own")

    def _copies(self, uid: str) -> None:
        """Give each copy of a bundle a frame and ids of its own."""
        frames = [b for b in self.bundles if b["_uid"] == uid]
        subs = list(dict.fromkeys(str(b["_uid"]) for b in self.bundles
                                  if b.get("parent_uid") == uid))
        rows = [i for i, m in enumerate(self.mods) if m.get("bundle_origin") in (uid, *subs)]
        if not rows or not frames:
            return
        name = frames[0].get("name")
        copies = self._split(frames, rows)
        if copies is None:
            self.left.append(
                f"bundle {name!r} is there {len(frames)} times under one id and its rows don't say "
                "which copy they belong to: remove the rows of one copy (remove_module) and "
                "repair again")
            return
        for n, part in enumerate(copies[1:], 1):
            outer = frames[n] if n < len(frames) else self._clone(frames[0])
            outer["_uid"] = new = E._uid(self.taken)
            for sub in subs:
                mine = [i for i in part if self.mods[i].get("bundle_origin") == sub]
                if not mine:
                    continue
                same = [b for b in self.bundles if b["_uid"] == sub]
                inner = same[1] if len(same) > 1 else self._clone(same[0])
                inner["_uid"], inner["parent_uid"] = E._uid(self.taken), new
                for i in mine:
                    self._put(i, inner["_uid"])
            for i in part:
                if self.mods[i].get("bundle_origin") == uid:
                    self._put(i, new)
        for extra in frames[len(copies):]:
            self.bundles[:] = [b for b in self.bundles if b is not extra]
        if len(copies) > 1:
            self.said.append(f"{len(copies)} copies of bundle {name!r} got ids of their own, so "
                             "each copy's constraints follow its own picks")
        elif len(frames) > 1:
            self.said.append(f"bundle {name!r} framed the same rows {len(frames)} times; one "
                             "frame stayed")

    def _clone(self, b: Row) -> Row:
        new = copy.deepcopy(b)
        self.bundles.append(new)
        return new

    def _split(self, frames: list[Row], rows: list[int]) -> list[list[int]] | None:
        """The rows of each copy, or None when nothing says."""
        n, ranges = len(frames), [self._range(b) for b in frames]
        flat = [i for r in ranges for i in r]
        if n > 1 and all(ranges) and sorted(flat) == rows:
            return sorted(ranges)
        ids = [str(self.mods[i].get("id")) for i in rows]

        def blocks(k: int) -> list[list[int]] | None:
            times = len(rows) // k if k and len(rows) % k == 0 else 0
            if times < 2 or ids != ids[:k] * times:
                return None
            return [rows[j * k:(j + 1) * k] for j in range(times)]

        runs = _runs(rows)
        if n > 1:
            found = blocks(len(rows) // n) if len(rows) % n == 0 else None
            if found:
                return found
            if len(set(ids)) == len(ids):
                return [rows]
            first = {str(self.mods[i].get("id")) for i in runs[0]}
            if len(runs) == n and all(
                    {str(self.mods[i].get("id")) for i in r} <= first for r in runs):
                return runs
            return None
        if ranges[0] and len(ranges[0]) < len(rows) and ranges[0][0] in rows:
            found = blocks(len(ranges[0]))
            if found:
                return found
        if len(runs) > 1:
            main = next((r for r in runs if ranges[0] and ranges[0][0] in r), runs[0])
            first = {str(self.mods[i].get("id")) for i in main}
            more = [r for r in runs if r is not main
                    and {str(self.mods[i].get("id")) for i in r} <= first]
            kept = sorted(i for r in runs if r not in more for i in r)
            return [kept, *more]
        return [rows]

    def _strays(self) -> None:
        """Rows that name a bundle which isn't here."""
        known = set(self._by_uid())
        lost = [i for i, m in enumerate(self.mods)
                if m.get("bundle_origin") and str(m["bundle_origin"]) not in known]
        for run in _runs(lost):
            home = self._between(run)
            for i in run:
                self._put(i, home)
            names = _list([_name(self.mods[i]) for i in run])
            self.said.append(
                f"{names} named a bundle that isn't here and "
                + (f"joined the bundle around {'it' if len(run) == 1 else 'them'}" if home else
                   f"{'is an ordinary row' if len(run) == 1 else 'are ordinary rows'} now"))

    def _parents(self) -> None:
        for b in list(self.bundles):
            up = b.get("parent_uid")
            if not up:
                continue
            by = self._by_uid()
            rows = [i for i, m in enumerate(self.mods) if m.get("bundle_origin") == b["_uid"]]
            if str(up) not in by:
                b.pop("parent_uid")
                home = self._between(rows) if rows else None
                if home and home != b["_uid"]:
                    b["parent_uid"] = home
                self.said.append(f"bundle {b.get('name')!r} named an outer bundle that isn't here "
                                 + ("and joined the one around it" if home else
                                    "and stands on its own now"))
            elif by[str(up)].get("parent_uid"):
                root = self._root(up)
                if root and root != b["_uid"]:
                    b["parent_uid"] = root
                else:
                    b.pop("parent_uid")
                self.said.append(f"bundle {b.get('name')!r} was nested too deep and moved up one "
                                 "level")
            up = b.get("parent_uid")
            if up and b.get("library_id") and b["library_id"] == by[str(up)].get("library_id"):
                for i in rows:
                    self._put(i, str(up))
                self.bundles[:] = [x for x in self.bundles if x is not b]
                self.said.append(f"bundle {b.get('name')!r} held itself: its rows belong to the "
                                 "outer one now")

    def _displaced(self) -> None:
        """A row of a bundle that stands apart from the others leaves it: where
        it runs stays as it is."""
        for b in sorted(self.bundles, key=lambda x: bool(x.get("parent_uid"))):
            uid, up = str(b["_uid"]), b.get("parent_uid")
            family = {uid, *(str(x["_uid"]) for x in self.bundles if x.get("parent_uid") == uid)}
            rows = [i for i, m in enumerate(self.mods) if m.get("bundle_origin") in family]
            if not rows:
                continue
            # A row without a bundle in between counts as inside (older files).
            inside = [i for i in range(rows[0], rows[-1] + 1)
                      if i in rows or not self.mods[i].get("bundle_origin")]
            own = set(rows)
            runs = [r for r in _runs(inside) if own & set(r)]
            if len(runs) < 2:
                continue
            main = max(runs, key=len)
            for run in runs:
                if run is main:
                    continue
                home = str(up) if up else self._between(run)
                apart = [i for i in run if i in own]
                for i in apart:
                    self._put(i, home)
                self.said.append(f"{_list([_name(self.mods[i]) for i in apart])} stood apart from "
                                 f"bundle {b.get('name')!r} and left it")

    def _ranges(self) -> None:
        """Each frame round its own rows, a frame without rows gone."""
        kept: list[Row] = []
        moved: list[str] = []
        for b in self.bundles:
            family = {b["_uid"], *(x["_uid"] for x in self.bundles
                                   if x.get("parent_uid") == b["_uid"])}
            rows = [i for i, m in enumerate(self.mods) if m.get("bundle_origin") in family]
            if not rows:
                self.said.append(f"bundle {b.get('name')!r} held no row and is gone")
                continue
            if (b.get("start_idx"), b.get("end_idx")) != (rows[0], rows[-1]):
                b["start_idx"], b["end_idx"] = rows[0], rows[-1]
                moved.append(repr(b.get("name")))
            kept.append(b)
        self.bundles[:] = kept
        if moved and not self.said:
            self.said.append(f"{_list(moved)} framed the wrong rows and "
                             f"{'frames its' if len(moved) == 1 else 'frame their'} own now")


# ── payloads ─────────────────────────────────────────────────────────────


def fix_payload(kind: str, payload: Row) -> list[str]:
    """Put right what has one answer; returns what was done."""
    said: list[str] = []
    key = E._ID_LISTS.get(kind)
    items = [o for o in payload.get(key) or [] if isinstance(o, dict)] if key else []
    seen: set[str] = set()
    again = 0
    for it in items:
        iid = it.get("id")
        if isinstance(iid, str) and iid in seen:
            it["id"] = E._module_id(seen | {str(x.get("id")) for x in items})
            again += 1
        seen.add(str(it.get("id")))
    if again:
        said.append(f"{_s(again, 'copied ' + str(key)[:-1])} got an id of "
                    f"{'its' if again == 1 else 'their'} own (per-use settings stay with the "
                    "first)")
    missing = sum(not it.get("id") for it in items)
    if missing:
        E.fill_ids(kind, payload)
        said.append(f"{_s(missing, str(key)[:-1])} got an id")
    if kind != "wildcard":
        return said
    for o in items:
        if o.get("is_null") and (o.get("value") or o.get("sub_categories") or o.get("fallback")):
            had = [repr(o["value"])] if o.get("value") else []
            had += [f"tag {t}" for t in o.get("sub_categories") or []]
            o["value"], o["sub_categories"] = "", []
            o.pop("fallback", None)
            said.append("the empty pick is empty now" + (f" (it held {_list(had)})" if had else ""))
    from engine.syntax.subcat_filter import validate_subcat_name

    tags = payload.get("sub_categories")
    tags = tags if isinstance(tags, list) else []
    used = [t for o in items for t in o.get("sub_categories") or [] if isinstance(t, str)]
    groups = payload.get("tag_groups")
    for members in groups.values() if isinstance(groups, dict) else []:
        used += [t for t in members if isinstance(t, str)] if isinstance(members, list) else []
    new = [t for t in dict.fromkeys(used) if t not in tags and not validate_subcat_name(t)]
    if new:
        payload["sub_categories"] = [*tags, *new]
        said.append(f"listed the {'tag' if len(new) == 1 else 'tags'} {_list(new, 12)}")
    return said


# ── the operation ────────────────────────────────────────────────────────


def _selects(m: Row) -> Iterator[Row]:
    """Every ``target_select`` with picks of a constraint row."""
    for holder in (m.get("payload"), m.get("instance")):
        ts = holder.get("target_select") if isinstance(holder, dict) else None
        if isinstance(ts, dict) and isinstance(ts.get("picks"), list):
            yield ts


def _pick_uid(p: Any) -> str:
    return str(p.get("uid") or p.get("carrier_uid") or "") if isinstance(p, dict) else ""


def _with_uid(p: Row, uid: str) -> Row:
    return {**p, ("uid" if p.get("uid") else "carrier_uid"): uid}


def _raw_modules(node: Row) -> list[Row]:
    raw = E.widget_get(node, "wp_modules")
    try:
        data = json.loads(raw) if isinstance(raw, str) and raw else raw
    except ValueError:
        return []
    mods = data.get("modules") if isinstance(data, dict) else None
    return [m for m in mods or [] if isinstance(m, dict)]


def _repoint(modules: list[Row], where: str, doubled: dict[str, list[str]], how: Any) -> bool:
    """Point this Context's rules at the right copies of rows that shared an
    id. ``doubled``: the old id → the ids of its copies, in order."""
    changed = False
    for m in modules:
        for ts in _selects(m):
            hit = [u for p in ts["picks"] if (u := _pick_uid(p)) in doubled]
            if not hit:
                continue
            if how not in ("own", "all"):
                raise EditError(
                    f"{_name(m)} in {where} picks a row that is there "
                    f"{len(doubled[hit[0]])} times under one id. Say which it means: "
                    'picks="own" (a copied rule picks the row copied with it, any other the first '
                    'one) or picks="all" (every copy, as it runs today). Ask the user when it '
                    "isn't clear.")
            mine = next((copies.index(str(m.get("_uid"))) for copies in doubled.values()
                         if str(m.get("_uid")) in copies), 0)
            out: list[Any] = []
            for p in ts["picks"]:
                copies = doubled.get(_pick_uid(p))
                if copies is None:
                    out.append(p)
                elif how == "all":
                    out += [_with_uid(p, u) for u in copies]
                else:
                    out.append(_with_uid(p, copies[min(mine, len(copies) - 1)]))
            ts["picks"] = out
            changed = True
    return changed


def _repoint_node(node: Row, doubled: dict[str, list[str]], how: Any) -> None:
    """The same in another Context, whose own rows keep their ids for now."""
    raw = E.widget_get(node, "wp_modules")
    mods = _raw_modules(node)
    if not _repoint(mods, E._label(node), doubled, how):
        return
    data = json.loads(raw) if isinstance(raw, str) else {**raw}
    E.widget_set(node, "wp_modules", json.dumps({**data, "modules": mods})
                 if isinstance(raw, str) else {**data, "modules": mods})


def _swap_id(v: Any, old: str, new: str) -> Any:
    """``old`` → ``new`` wherever a payload names a module."""
    if isinstance(v, str):
        if v == old:
            return new
        return re.sub(r"@\{" + re.escape(old) + r"(?=[#:!}])", "@{" + new, v)
    if isinstance(v, list):
        return [_swap_id(x, old, new) for x in v]
    if isinstance(v, dict):
        return {k: _swap_id(x, old, new) for k, x in v.items()}
    return v


def op_repair(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    every = [n for n in E._nodes(data) if n.get("type") == "WP_Context"]
    nodes = [E.find_node(data, op["node"])] if op.get("node") is not None else every
    how = op.get("picks")
    if how not in (None, "own", "all"):
        raise EditError('picks is "own" or "all".')
    bodies: list[tuple[E.Body, str]] = []
    said: list[str] = []
    left: list[str] = []
    for node in nodes:
        ids = Counter(str(m.get("_uid") or "") for m in _raw_modules(node))
        try:
            E.settled(node, "wp_modules")
            body = E.Body(node)
        except EditError as exc:
            if op.get("node") is not None:
                raise
            left.append(str(exc))
            continue
        label = E._label(node)
        before = json.dumps(body.data)
        # `Body` gives a second row with the same id (or none) a new one.
        doubled: dict[str, list[str]] = {}
        for raw, m in zip(_raw_modules(node), body.modules, strict=True):
            old = str(raw.get("_uid") or "")
            if old and ids[old] > 1:
                doubled.setdefault(old, []).append(str(m["_uid"]))
        fresh = sum(len(v) - 1 for v in doubled.values()) + ids.get("", 0)
        here = [f"{_s(fresh, 'row')} got an id of {'its' if fresh == 1 else 'their'} own"] \
            if fresh else []
        frames = Frames(body.modules, body.bundles, body.taken)
        frames.fix()
        here += frames.said
        left += [f"{label}: {t}" for t in frames.left]
        for i, m in enumerate(body.modules):
            payload, kind = m.get("payload"), str(m.get("type") or "")
            if not isinstance(payload, dict) or kind not in E.KINDS:
                continue
            done = fix_payload(kind, payload)
            if done:
                if kind == "fixed_values":
                    m["entries"] = E._entries(kind, payload)
                if m.get("payload_hash"):
                    from engine.modules.snapshot import payload_hash

                    m["payload_hash"] = payload_hash(payload)
                here.append(f"#{i + 1} {_name(m)}: {', '.join(done)}")
            left += [f"{label} #{i + 1} {_name(m)}: {t}"
                     for t in E.payload_faults(kind, payload).values()]
        if doubled:
            _repoint(body.modules, label, doubled, how)
            for other in every:
                if other is not node:
                    _repoint_node(other, doubled, how)
            axes = _swept(data, doubled)
            if axes:
                here.append(f"{axes} sweeps a row that was there twice: it sweeps the first one "
                            "now")
        if here or json.dumps(body.data) != before:
            bodies.append((body, label))
            said.append(f"{label}: " + "; ".join(here or ["put its frames right"]))
            _store(body)
    said += _module_ids(data, nodes)
    if left:
        said.append("can't be repaired here: " + "; ".join(left[:12])
                    + (f"; and {len(left) - 12} more" if len(left) > 12 else ""))
    return "repaired " + ". ".join(said) if bodies or said else \
        "nothing to repair: ids, bundles and payloads are in order"


def _store(body: E.Body) -> None:
    """Write a body whose frames are right already (`Body.write` works from
    the frames it read, which were the broken ones)."""
    body.data["modules"] = body.modules
    if body.bundles or "bundles" in body.data:
        body.data["bundles"] = body.bundles
    E.widget_set(body.node, "wp_modules", json.dumps(body.data) if body.was_text else body.data)


def _swept(data: dict[str, Any], doubled: dict[str, list[str]]) -> str:
    for n in E._nodes(data):
        if n.get("type") == "WP_ContextLoop":
            values = json.dumps([n.get("widgets_values"), n.get("widgets_values_named")])
            if any(u in values for u in doubled):
                return E._label(n)
    return ""


def _module_ids(data: dict[str, Any], nodes: list[Row]) -> list[str]:
    """Rows whose module id isn't one: a new id, and every link with it."""
    bad = {str(m.get("id")): m for n in nodes for m in _raw_modules(n)
           if not E.HEX8.match(str(m.get("id") or ""))}
    taken = E._workflow_ids(data)
    said = []
    for old, row in bad.items():
        new = E._module_id(taken)
        for n in E._nodes(data):
            if n.get("type") != "WP_Context":
                continue
            try:
                E.settled(n, "wp_modules")
                body = E.Body(n)
            except EditError:
                continue
            for m in body.modules:
                if str(m.get("id")) == old and (old != "None" or m.get("name") == row.get("name")):
                    m["id"] = new
                for part in ("payload", "instance"):
                    if old and isinstance(m.get(part), dict):
                        m[part] = _swap_id(m[part], old, new)
            _store(body)
        said.append(f"{_name(row)} got a module id, and its links follow")
    return said


# ── relink ───────────────────────────────────────────────────────────────


def _wanted(ref: Any, known: dict[str, str], what: str, must: bool) -> str:
    key = str(ref or "").strip()
    if not key:
        raise EditError(f"relink needs {what}: a wildcard's name or id.")
    if key in known:
        return key
    hits = [i for i, n in known.items() if n.strip().lower() == key.lower()]
    if len(hits) == 1:
        return hits[0]
    if hits:
        raise EditError(f"{len(hits)} wildcards are called {ref!r}: use an id "
                        f"({', '.join(hits)}).")
    if E.HEX8.match(key) and not must:
        return key  # a wildcard that's gone, which is what relink is for
    raise EditError(f"{what}: no wildcard {ref!r} in this workflow or the library.")


def op_relink(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    from wp_agent import parts

    known = E._wildcard_names(data, lib)
    old = _wanted(op.get("from"), known, "from", False)
    new = _wanted(op.get("to"), known, "to", True)
    if old == new:
        raise EditError("from and to are the same wildcard.")
    name = known.get(new, "")
    ref = re.compile(r"@\{" + old + r"(?:#[^#:}@{!]*)?(?=[:!}])")
    target = parts._wildcard(data, lib, new)
    tags, _ = parts._tags(target)
    values = {str(o.get("value")) for o in (target or {}).get("options") or []
              if isinstance(o, dict)}
    changed: list[str] = []
    misses: list[str] = []
    copies = 0

    def walk(v: Any) -> Any:
        if isinstance(v, str):
            return ref.sub(f"@{{{new}#{name}" if name else f"@{{{new}", v) if "@{" in v else v
        if isinstance(v, list):
            return [walk(x) for x in v]
        if isinstance(v, dict):
            return {k: walk(x) for k, x in v.items()}
        return v

    nodes = [E.find_node(data, op["node"])] if op.get("node") is not None else \
        [n for n in E._nodes(data) if n.get("type") == "WP_Context"]
    for node in nodes:
        body = E.open_body(data, {"node": node.get("id")})
        touched = False
        for m in body.modules:
            was = json.dumps([m.get("payload"), m.get("instance")])
            for part in ("payload", "instance"):
                if isinstance(m.get(part), dict):
                    m[part] = walk(m[part])
            raw = m.get("payload")
            p: Row = raw if isinstance(raw, dict) else {}
            if m.get("type") == "constraint":
                for end in ("source", "target"):
                    if p.get(f"{end}_wildcard_id") == old:
                        p[f"{end}_wildcard_id"] = new
                        misses += _misses(m, p, end, tags, values)
            if json.dumps([m.get("payload"), m.get("instance")]) == was:
                continue
            touched = True
            changed.append(f"{_name(m)} in {E._label(node)}")
            if m.get("payload_hash"):
                from engine.modules.snapshot import payload_hash

                m["payload_hash"] = payload_hash(p)
            copies += parts._linked(m, lib)
        if touched:
            body.write()
    if not changed:
        raise EditError(f"Nothing points at {known.get(old, old)!r} here.")
    text = f"{_list(changed)} now {'point' if len(changed) > 1 else 'points'} at {name or new}"
    if misses:
        text += f". {name or new} doesn't have what some rules name, so those do nothing: " \
            + _list(list(dict.fromkeys(misses)))
    if copies:
        text += ". Only this workflow's copies changed: the library is as it was"
    return text


def _misses(m: Row, p: Row, end: str, tags: list[str], values: set[str]) -> list[str]:
    """Tags and texts a constraint names that its new wildcard doesn't have."""
    raw = p.get("matrix")
    matrix: Row = raw if isinstance(raw, dict) else {}
    named = list(matrix) if end == "source" else \
        [t for row in matrix.values() if isinstance(row, dict) for t in row]
    out = [f"{_name(m)}: tag {t}" for t in named if t not in tags]
    for x in p.get("exceptions") or []:
        text = x.get(f"{end}_value") if isinstance(x, dict) else None
        if isinstance(text, str) and text and text not in values:
            out.append(f"{_name(m)}: {text!r}")
    return out


HANDLERS = {"repair": op_repair, "relink": op_relink}

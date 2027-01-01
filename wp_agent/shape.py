"""Edits to the shape of a workflow: nodes, modes, wires, and rows grouped
into a bundle."""
from __future__ import annotations

import re
from typing import Any

from wp_agent import edit as E
from wp_agent.edit import EditError
from wp_agent.workflow import BYPASS, MUTE

MODES = {"on": 0, "mute": MUTE, "muted": MUTE, "bypass": BYPASS, "bypassed": BYPASS,
         "0": 0, "2": MUTE, "4": BYPASS}
WORDS = {0: "on", MUTE: "muted", BYPASS: "bypassed"}


def _links(data: dict[str, Any]) -> list[list[Any]]:
    return [lk for lk in data.get("links") or [] if isinstance(lk, list) and len(lk) >= 5]


def _slots(node: dict[str, Any], kind: str) -> list[dict[str, Any]]:
    return [s for s in node.get(kind) or [] if isinstance(s, dict)]


def _slot_name(node: dict[str, Any], kind: str, i: int) -> str:
    slots = _slots(node, kind)
    return str(slots[i].get("name") or i) if 0 <= i < len(slots) else str(i)


def op_remove_node(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    """Take a node out; what it passed on comes from the node before it, as
    ComfyUI does when a node is bypassed."""
    node = E.find_node(data, op.get("node"))
    nid, label = node.get("id"), E._label(node)
    by_id = {n.get("id"): n for n in E._nodes(data)}
    into = {lk[4]: lk for lk in _links(data) if lk[3] == nid}
    joined: list[str] = []
    cut: list[str] = []
    for lk in [lk for lk in _links(data) if lk[1] == nid]:
        dst = by_id.get(lk[3])
        outs = _slots(node, "outputs")
        kind = outs[lk[2]].get("type") if lk[2] < len(outs) else None
        source = next((into[i] for i, s in enumerate(_slots(node, "inputs"))
                       if i in into and s.get("type") == kind), None)
        src = by_id.get(source[1]) if source else None
        if dst is None:
            continue
        if source and src is not None:
            E._link(data, src, source[2], dst, lk[4], str(kind))
            joined.append(f"{E._label(src)} → {E._label(dst)}")
        else:
            cut.append(f"{E._label(dst)}'s {_slot_name(dst, 'inputs', lk[4])}")
    for lk in [lk for lk in _links(data) if nid in (lk[1], lk[3])]:
        E._unlink(data, lk[0])
    data["nodes"] = [n for n in data["nodes"] if n is not node]
    text = f"removed {label}"
    if joined:
        text += f", joining {', '.join(joined)}"
    if cut:
        text += f". Nothing feeds {', '.join(cut)} any more"
    return text


def op_set_mode(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    node = E.find_node(data, op.get("node"))
    mode = MODES.get(str(op.get("mode")).strip().lower())
    if mode is None:
        raise EditError(f"mode is on, mute or bypass, not {op.get('mode')!r}.")
    old = WORDS.get(int(node.get("mode") or 0), "on")
    node["mode"] = mode
    text = f"{E._label(node)}: {old} → {WORDS[mode]}"
    chained = any(s.get("type") == E.CONTEXT and s.get("links") for s in _slots(node, "outputs"))
    if mode == MUTE and chained:
        text += ". A muted node stops the chain: nothing from here or above reaches the nodes " \
            "below. bypass leaves it out and passes the rest on"
    if any('"control"' in str(n.get("widgets_values")) for n in E._nodes(data)
           if n.get("type") == "WP_Toggles"):
        text += ". A WP Toggles switch that mutes or bypasses nodes sets its own again when the " \
            "file is opened"
    return text


def op_unwire(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    if op.get("to") is None and op.get("from") is None:
        raise EditError("unwire needs to (the node whose input is cut), from, or both.")
    dst = E.find_node(data, op["to"]) if op.get("to") is not None else None
    src = E.find_node(data, op["from"]) if op.get("from") is not None else None
    want = str(op["input"]).strip().lower() if op.get("input") is not None else None
    if want is not None and dst is None:
        raise EditError("input is an input of the to node: pass to as well.")
    by_id = {n.get("id"): n for n in E._nodes(data)}
    hits = [lk for lk in _links(data)
            if (dst is None or lk[3] == dst.get("id")) and (src is None or lk[1] == src.get("id"))
            and (want is None or want == ("context" if lk[-1] == E.CONTEXT else "")
                 or _slot_name(by_id.get(lk[3]) or {}, "inputs", lk[4]).lower() == want)]
    named = [(lk, f"{E._label(by_id[lk[1]])} → {E._label(by_id[lk[3]])} "
                  f"{_slot_name(by_id[lk[3]], 'inputs', lk[4])}")
             for lk in hits if lk[1] in by_id and lk[3] in by_id]
    if not named:
        have = [_slot_name(dst, "inputs", lk[4]) for lk in _links(data)
                if lk[3] == dst.get("id")] if dst else []
        raise EditError("No wire there." + (
            f" {E._label(dst)} has wires into: {', '.join(have) or 'nothing'}." if dst else ""))
    if len(named) > 1 and (dst is None or src is None):
        raise EditError("That is more than one wire: "
                        f"{'; '.join(t for _, t in named[:12])}. Name from, to and input.")
    for lk, _ in named:
        E._unlink(data, lk[0])
    return f"cut {', '.join(t for _, t in named)}"


def _refs(body: E.Body, rows: Any) -> list[int]:
    """The rows asked for: a list of them, or "#2-#5"."""
    if isinstance(rows, str):
        m = re.fullmatch(r"\s*#?(\d+)\s*(?:-|–|\.\.|to)\s*#?(\d+)\s*", rows)
        rows = [f"#{i}" for i in range(int(m[1]), int(m[2]) + 1)] if m and \
            0 < int(m[1]) <= int(m[2]) <= len(body.modules) else [rows]
    if not isinstance(rows, list) or not rows:
        raise EditError('make_bundle needs rows, e.g. ["Hair", "Outfit"] or "#2-#5".')
    return sorted({body.row_index(r) for r in rows})


def op_make_bundle(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = E.open_body(data, op)
    name = str(op.get("name") or "").strip()
    if not name:
        raise EditError("make_bundle needs a name.")
    idx = _refs(body, op.get("rows"))
    if idx != list(range(idx[0], idx[-1] + 1)):
        raise EditError("The rows of a bundle sit next to each other: move them together first "
                        f"(move_module). These are rows {', '.join(str(i + 1) for i in idx)}.")
    uids = [str(body.modules[i]["_uid"]) for i in idx]
    owners = {u: body.owner(u) for u in uids}
    by = {str(b["_uid"]): b for b in body.bundles}
    homes = {body.chain_of(o)[-1] if o else None for o in owners.values()}
    parent: str | None = None
    wrapped: list[dict[str, Any]] = []
    only = next(iter(homes)) if len(homes) == 1 else None
    if only and set(uids) < set(body.members[only]):
        if any(o != only for o in owners.values()):
            raise EditError("Bundles nest one level only, and some of these rows are in a "
                            "sub-bundle already.")
        parent = only
    else:
        for home in homes - {None}:
            b = by[str(home)]
            if not set(body.members[str(home)]) <= set(uids):
                raise EditError(f"Bundle {b.get('name')!r} is only partly in these rows: take all "
                                "of its rows or none.")
            if any(x.get("parent_uid") == home for x in body.bundles):
                raise EditError(f"Bundle {b.get('name')!r} holds a bundle already, and bundles "
                                "nest one level only.")
            wrapped.append(b)
    new = {
        "_uid": E._uid(body.taken), "library_id": "", "start_idx": idx[0], "end_idx": idx[-1],
        "enabled": True, "collapsed": False, "inserted_at_hash": "", "name": name, "color": None,
        **({"parent_uid": parent} if parent else {}),
    }
    for b in wrapped:
        b["parent_uid"] = new["_uid"]
    for i in idx:
        if not any(owners[str(body.modules[i]["_uid"])] == str(b["_uid"]) for b in wrapped):
            body.modules[i]["bundle_origin"] = new["_uid"]
    body.bundles.append(new)
    body.members[new["_uid"]] = uids
    body.write()
    where = f" inside {by[parent].get('name')!r}" if parent else ""
    return (f"grouped {len(uids)} row{'s' if len(uids) > 1 else ''} of {E._label(body.node)} into "
            f"bundle {name!r}{where} (only in this workflow: it isn't a library bundle)")


HANDLERS = {
    "remove_node": op_remove_node,
    "set_mode": op_set_mode,
    "unwire": op_unwire,
    "make_bundle": op_make_bundle,
}

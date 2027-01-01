"""Read a workflow the way an agent needs it: the chain, and why order matters.

``inspect`` lists every WP node in run order with its rows. ``order_explain``
takes one row and says, for each variable it reads and writes and for a
constraint's source and target, where the other side sits: earlier or later
in the same node, in a node up or down the chain, or in a branch that never
meets this one. From that it gives the earliest and latest row the module can
take in its node.
"""

from __future__ import annotations

import json
import re
from typing import Any

from engine import assembler_frames, file_name
from wp_agent.checks import context_body, widget_values
from wp_agent.copies import differences
from wp_agent.icons import ROW_WIDGETS, rows_of
from wp_agent.library import constraint_ends, module_reads, module_writes
from wp_agent.workflow import BYPASS, MUTE, Graph, Node

CONTEXT = "PIPELINE_CONTEXT"
CHAIN = (
    "WP_Context",
    "WP_ContextLoop",
    "WP_ContextInjector",
    "WP_ModelInfo",
    "WP_Toggles",
    "WP_Slider",
    "WP_Slider2D",
    "WP_Slider3D",
    "WP_Seeds",
)
READERS = (
    "WP_PromptAssembler",
    "WP_FileName",
    "WP_Debug",
    "WP_VarToBool",
    "WP_VarToInt",
    "WP_VarToFloat",
    "WP_VarToChoice",
    "WP_ImageFilter",
)


def _json(raw: Any) -> dict[str, Any]:
    if isinstance(raw, dict):
        return raw
    try:
        data = json.loads(raw) if isinstance(raw, str) and raw.strip() else {}
    except ValueError:
        return {}
    return data if isinstance(data, dict) else {}


def _context_edges(graph: Graph) -> dict[str, list[str]]:
    """node id -> the WP nodes its context output feeds."""
    out: dict[str, list[str]] = {}
    for lk in graph.links:
        a, b = graph.nodes.get(lk.origin), graph.nodes.get(lk.target)
        if a is None or b is None:
            continue
        if lk.type == CONTEXT or (a.type in CHAIN and b.type in CHAIN + READERS):
            out.setdefault(lk.origin, []).append(lk.target)
    return out


def run_order(graph: Graph) -> list[Node]:
    """WP nodes in the order the chain runs them (ties by id)."""
    from wp_agent.nodes import FRONTEND_ONLY

    wp = {
        i: n
        for i, n in graph.nodes.items()
        if n.type.startswith("WP_") and n.type not in FRONTEND_ONLY
    }
    edges = _context_edges(graph)
    indeg = {i: 0 for i in wp}
    for a, outs in edges.items():
        for b in outs:
            if b in indeg and a in wp:
                indeg[b] += 1
    ready = sorted((i for i, d in indeg.items() if d == 0), key=_idkey)
    order: list[str] = []
    while ready:
        i = ready.pop(0)
        order.append(i)
        for b in edges.get(i, []):
            if b in indeg:
                indeg[b] -= 1
                if indeg[b] == 0:
                    ready.append(b)
                    ready.sort(key=_idkey)
    order += [i for i in wp if i not in order]  # a cycle: list the rest anyway
    return [wp[i] for i in order]


def _idkey(i: str) -> tuple[int, ...]:
    return tuple(int(p) if p.isdigit() else 0 for p in i.split(":"))


def upstream_of(graph: Graph, node_id: str) -> set[str]:
    back: dict[str, list[str]] = {}
    for a, outs in _context_edges(graph).items():
        for b in outs:
            back.setdefault(b, []).append(a)
    seen: set[str] = set()
    todo = list(back.get(node_id, []))
    while todo:
        i = todo.pop()
        if i not in seen:
            seen.add(i)
            todo += back.get(i, [])
    return seen


def node_writes(node: Node) -> list[str]:
    """Variables a non-Context chain node writes."""
    w = widget_values(node)
    if node.type == "WP_ContextLoop":
        return [
            str(_json(w.get("wp_context_loop_config")).get("iteration_var_name") or "iteration")
        ]
    if node.type == "WP_ModelInfo":
        return ["model_family", "model_variant", "model_name"]
    key = {
        "WP_ContextInjector": "wp_rows",
        "WP_Toggles": "wp_toggles",
        "WP_Slider": "wp_sliders",
        "WP_Slider2D": "wp_sliders",
        "WP_Slider3D": "wp_sliders",
    }.get(node.type)
    if not key:
        return []
    out = []
    for r in _json(w.get(key)).get("rows") or []:
        if isinstance(r, dict):
            if r.get("enabled") is False:
                continue
            v = str(r.get("var") or r.get("binding") or "").strip().lstrip("$")
            if v:
                out.append(v)
    return out


_VAR = re.compile(r"\$([A-Za-z_][A-Za-z0-9_]*)")


def node_reads(node: Node) -> list[str]:
    """Variables an Assembler template, a file name or a Var → node reads."""
    w = widget_values(node)
    if node.type == "WP_PromptAssembler":
        # A Loop frame's own prompt / negative (`wp_frames`) is read too.
        own = assembler_frames.parse(w.get("wp_frames"))
        extra = " ".join(t for e in own.values() for t in e.values())
        text = f"{w.get('template') or ''} {w.get('negative_template') or ''} {extra}"
        return sorted(set(_VAR.findall(text)) - {"negatives"})
    if node.type == "WP_FileName":
        name = file_name.parse_config(w.get("wp_file_name")).template
        return sorted(set(_VAR.findall(name)) - {"text"})
    if node.type.startswith("WP_VarTo"):
        v = str(w.get("wp_var_name") or "").strip().lstrip("$").split(".")[0]
        return [v] if v else []
    return []


def _mode(node: Node) -> str:
    return {MUTE: "muted", BYPASS: "bypassed"}.get(node.mode, "on")


def _rows(node: Node) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    body, _ = context_body(node)
    if body is None:
        return [], []
    mods = [m for m in body.get("modules") or [] if isinstance(m, dict)]
    bundles = [b for b in body.get("bundles") or [] if isinstance(b, dict)]
    return mods, bundles


def _bundle_path(i: int, bundles: list[dict[str, Any]]) -> str:
    names = [
        str(b.get("name") or b.get("_uid"))
        for b in bundles
        if isinstance(b.get("start_idx"), int)
        and isinstance(b.get("end_idx"), int)
        and b["start_idx"] <= i <= b["end_idx"]
    ]
    return " › ".join(names)


def _row_line(i: int, m: dict[str, Any], bundles: list[dict[str, Any]]) -> dict[str, Any]:
    name = str((m.get("meta") or {}).get("name") or m.get("id"))
    out: dict[str, Any] = {
        "row": i + 1,
        "name": name,
        "kind": m.get("type"),
        "_uid": m.get("_uid"),
        "id": m.get("id"),
    }
    if m.get("enabled") is False:
        out["off"] = True
    path = _bundle_path(i, bundles)
    if path:
        out["bundle"] = path
    out["writes"] = module_writes(m)
    reads = module_reads(m)
    if reads:
        out["reads"] = reads
    return out


def _setting(row: dict[str, Any]) -> str:
    """A Toggles / Slider / Seeds / Injector row in one line."""
    name = str(row.get("name") or row.get("binding") or row.get("id") or "?")
    if row.get("kind") == "label":
        return f"[group] {name}" + (f" · icon {row['icon']}" if row.get("icon") else "")
    var = row.get("var") or row.get("binding")
    parts = [f"{name} → ${var}" if var else name]
    if "on" in row:
        parts.append("on" if row.get("on") is True else "off")
    elif "value" in row:
        parts.append(f"{row['value']}" + (f" ({row['min']}..{row['max']})"
                                          if "min" in row and "max" in row else ""))
    if row.get("enabled") is False:
        parts.append("off")
    parts += [f"{k} {row[k]}" for k in ("mode", "icon") if row.get(k)]
    for k in ("value", "template", "negative"):
        if isinstance(row.get(k), str) and row[k]:
            parts.append(f"{k} {row[k][:80]!r}")
    if row.get("frames"):
        parts.append("has per-frame values")
    return " · ".join(parts)


def _compact(line: dict[str, Any]) -> str:
    """A Context row in one line: ``3 Hair (wildcard 1a2b…) → $hair``."""
    out = f"{line['row']} {line['name']} ({line['kind']}, _uid {line['_uid']})"
    if line.get("off"):
        out += " OFF"
    if line.get("bundle"):
        out += f" in {line['bundle']}"
    if line.get("writes"):
        out += " → " + ", ".join(f"${v}" for v in line["writes"][:6])
    if line.get("reads"):
        out += " ← " + ", ".join(f"${v}" for v in line["reads"][:6])
    return out


def compact(result: dict[str, Any]) -> dict[str, Any]:
    """``inspect``'s answer with every row in one line."""
    nodes = []
    for n in result["nodes"]:
        rows = n.get("rows")
        nodes.append({**n, "rows": [_compact(r) for r in rows]} if rows else n)
    return {**result, "nodes": nodes}


def read_row(graph: Graph, node: str | None, row: str) -> dict[str, Any]:
    """One row in full: its payload, and the settings for this use."""
    found = []
    key = row.strip()
    for n in run_order(graph):
        if node is not None and n.id != str(node) and (n.title or "").lower() != str(node).lower():
            continue
        if n.type == "WP_Context":
            mods, bundles = _rows(n)
            for i, m in enumerate(mods):
                name = str((m.get("meta") or {}).get("name") or "")
                if key.lower() in (name.lower(), str(m.get("_uid")), str(m.get("id"))) or (
                    node is not None and key == f"#{i + 1}"
                ):
                    found.append({"node": n.label, **_row_line(i, m, bundles),
                                  "payload": m.get("payload"),
                                  **({"instance": m["instance"]} if m.get("instance") else {})})
        elif n.type in ROW_WIDGETS:
            for i, r in enumerate(rows_of(n.type, widget_values(n))):
                names = [str(r.get(k) or "").lower() for k in ("name", "var", "binding", "id",
                                                               "_uid")]
                if key.lstrip("$").lower() in names or (node is not None and key == f"#{i + 1}"):
                    found.append({"node": n.label, "row": i + 1, "settings": r})
    if not found:
        raise ValueError(f"No row {row!r}" + (f" in node {node!r}" if node else "")
                         + ". Name it by its name, _uid or #N (with node=).")
    return {"rows": found}


def find_text(graph: Graph, text: str, node: str | None = None,
              most: int = 60) -> dict[str, Any]:
    """Where ``text`` stands in the WP nodes' payloads and widgets, with the
    path ``set_part`` takes."""
    low = text.strip().lower()
    hits: list[dict[str, Any]] = []
    total = 0

    def walk(v: Any, path: list[str], where: dict[str, Any]) -> None:
        nonlocal total
        if isinstance(v, dict):
            for k, x in v.items():
                if k in ("id", "_uid", "payload_hash"):
                    continue
                if low in str(k).lower() and isinstance(x, (dict, list)):
                    hit(f"{k}", [*path, str(k)], where)
                walk(x, [*path, str(k)], where)
        elif isinstance(v, list):
            for i, x in enumerate(v):
                walk(x, [*path, f"#{i + 1}"], where)
        elif isinstance(v, str) and low in v.lower():
            at = v.lower().index(low)
            start = max(0, at - 50)
            hit(("…" if start else "") + v[start: at + len(low) + 80], path, where)

    def hit(snippet: str, path: list[str], where: dict[str, Any]) -> None:
        nonlocal total
        total += 1
        if len(hits) < most:
            hits.append({**where, "path": "/".join(path), "text": snippet})

    for n in run_order(graph):
        if node is not None and n.id != str(node) and (n.title or "").lower() != str(node).lower():
            continue
        if n.type == "WP_Context":
            for i, m in enumerate(_rows(n)[0]):
                name = str((m.get("meta") or {}).get("name") or m.get("id"))
                where = {"node": n.label, "row": f"#{i + 1} {name}"}
                if low in name.lower():
                    hit(name, ["(its name)"], where)
                walk(m.get("payload") or {}, [], where)
                walk(m.get("instance") or {}, ["(instance)"], where)
        else:
            for name, v in widget_values(n).items():
                body = _json(v) if str(v).lstrip()[:1] == "{" else v
                walk(body, [] if isinstance(body, dict) else [name],
                     {"node": n.label, "widget": name})
    return {"found": total, "places": hits,
            **({"more": f"{total - most} more: pass node= or a longer text"}
               if total > most else {})}


def inspect(graph: Graph, node: str | None = None, *, full: bool = False) -> dict[str, Any]:
    from wp_agent.nodes import node_specs

    order = run_order(graph)
    edges = _context_edges(graph)
    back: dict[str, list[str]] = {}
    for a, outs in edges.items():
        for b in outs:
            back.setdefault(b, []).append(a)
    out: list[dict[str, Any]] = []
    for n in order:
        if node is not None and n.id != str(node) and (n.title or "").lower() != str(node).lower():
            continue
        item: dict[str, Any] = {"node": n.id, "type": n.type, "title": n.title or n.type}
        if n.mode:
            item["mode"] = _mode(n)
        ups = [graph.nodes[i].label for i in back.get(n.id, []) if i in graph.nodes]
        downs = [graph.nodes[i].label for i in edges.get(n.id, []) if i in graph.nodes]
        if ups:
            item["fed_by"] = ups
        if downs:
            item["feeds"] = downs
        if n.type == "WP_Context":
            mods, bundles = _rows(n)
            item["rows"] = [_row_line(i, m, bundles) for i, m in enumerate(mods)]
            if bundles:
                item["bundles"] = [
                    {
                        "name": b.get("name"),
                        "_uid": b.get("_uid"),
                        "rows": f"{int(b.get('start_idx', 0)) + 1}..{int(b.get('end_idx', 0)) + 1}",
                        **({"inside": b["parent_uid"]} if b.get("parent_uid") else {}),
                        **({"off": True} if b.get("enabled") is False else {}),
                    }
                    for b in bundles
                ]
            if full:
                item["payloads"] = {str(m.get("_uid")): m.get("payload") for m in mods}
        elif n.type in CHAIN:
            w = node_writes(n)
            if w:
                item["writes"] = w
        elif n.type == "WP_PromptAssembler":
            vals = widget_values(n)
            item["template"] = str(vals.get("template") or "")[:400]
            if assembler_frames.is_json(vals.get("wp_frames")):
                item["format"] = "json"
            # Loop frames with a prompt / negative of their own (1-based).
            own = assembler_frames.parse(vals.get("wp_frames"))
            if own:
                item["frames"] = {
                    str(k + 1): {key: text[:400] for key, text in e.items()}
                    for k, e in sorted(own.items())
                }
        elif n.type == "WP_FileName":
            item["name"] = file_name.parse_config(
                widget_values(n).get("wp_file_name")).template[:400]
        if n.type in ROW_WIDGETS:
            rows = rows_of(n.type, widget_values(n))
            if rows:
                item["settings"] = [_setting(r) for r in rows]
        spec = node_specs().get(n.type)
        if spec is not None and node is not None:
            item["widgets"] = [w for w in spec.widgets if w != "control_after_generate"]
        if spec is not None:
            diff = differences(n.widgets_values, n.widgets_named, spec.widgets)
            if diff:
                item["copies_differ"] = diff
        out.append(item)
    if node is not None and not out:
        raise ValueError(f"No WP node {node!r} in the workflow.")
    return {"nodes": out, "count": len(out)}


# ── order explain ────────────────────────────────────────────────────────


def _where(
    graph: Graph, ups: set[str], here: Node, here_row: int, node: Node, row: int | None
) -> str:
    if node.id == here.id:
        if row is None:
            return "this node"
        return "earlier in this node" if row < here_row else "later in this node"
    if node.id in ups:
        return "upstream node"
    if here.id in upstream_of(graph, node.id):
        return "downstream node"
    return "another branch (never meets this node)"


def _producers(graph: Graph) -> list[tuple[Node, int | None, str, dict[str, Any] | None]]:
    """(node, row index or None, label, module) for everything in the chain."""
    out: list[tuple[Node, int | None, str, dict[str, Any] | None]] = []
    for n in graph.nodes.values():
        if n.type == "WP_Context":
            for i, m in enumerate(_rows(n)[0]):
                out.append((n, i, str((m.get("meta") or {}).get("name") or m.get("id")), m))
        elif n.type in CHAIN or n.type in READERS:
            out.append((n, None, n.title or n.type, None))
    return out


def order_explain(graph: Graph, node: str, row: str) -> dict[str, Any]:
    here = graph.nodes.get(str(node)) or next(
        (n for n in graph.nodes.values() if (n.title or "").lower() == str(node).lower()), None
    )
    if here is None or here.type != "WP_Context":
        raise ValueError(f"{node!r} isn't a WP Context in this workflow.")
    mods, _ = _rows(here)
    key = str(row).strip()
    idx = next((i for i, m in enumerate(mods) if m.get("_uid") == key), None)
    if idx is None and key.startswith("#") and key[1:].isdigit():
        idx = int(key[1:]) - 1 if 0 < int(key[1:]) <= len(mods) else None
    if idx is None:
        hits = [
            i
            for i, m in enumerate(mods)
            if str((m.get("meta") or {}).get("name") or "").lower() == key.lower()
        ]
        idx = hits[0] if len(hits) == 1 else None
    if idx is None:
        raise ValueError(f"No single row {row!r} in {here.label}; name it by _uid or #N.")
    me = mods[idx]
    ups = upstream_of(graph, here.id)
    everything = _producers(graph)
    lo, hi = 0, len(mods) - 1
    problems: list[str] = []

    def side(var: str, want_writer: bool) -> list[dict[str, Any]]:
        found = []
        for n, r, label, m in everything:
            if n.id == here.id and r == idx:
                continue
            if m is not None:
                hit = var in (module_writes(m) if want_writer else module_reads(m))
            else:
                hit = var in (node_writes(n) if want_writer else node_reads(n))
            if hit:
                found.append(
                    {
                        "where": _where(graph, ups, here, idx, n, r),
                        "node": n.label,
                        **({"row": r + 1} if r is not None else {}),
                        "name": label,
                    }
                )
        return found

    reads = []
    for v in module_reads(me):
        writers = side(v, True)
        reads.append({"var": v, "written_by": writers})
        good = [w for w in writers if w["where"] in ("earlier in this node", "upstream node")]
        same = [w["row"] for w in writers if w["where"] == "earlier in this node"]
        if same:
            lo = max(lo, max(same))
        if not good:
            later = [w for w in writers if w["where"] in ("later in this node", "downstream node")]
            problems.append(
                f"${v} is read here but only written {'later' if later else 'nowhere upstream'}: "
                + (
                    "move this row below " + ", ".join(f"{w['name']} ({w['node']})" for w in later)
                    if later
                    else "add the module that writes it before this row, or a WP Context "
                    "Injector / pin upstream"
                )
            )
    writes = []
    for v in module_writes(me):
        readers = side(v, False)
        writes.append({"var": v, "read_by": readers})
        same = [w["row"] for w in readers if w["where"] == "later in this node"]
        if same:
            hi = min(hi, min(same) - 2)
    out: dict[str, Any] = {
        "node": here.label,
        "row": idx + 1,
        "name": (me.get("meta") or {}).get("name"),
        "kind": me.get("type"),
        "reads": reads,
        "writes": writes,
    }
    if me.get("type") == "constraint":
        src, tgt = constraint_ends(me)
        ends: dict[str, Any] = {}
        for label, wid, before in (("source", src, True), ("target", tgt, False)):
            places = [
                {
                    "where": _where(graph, ups, here, idx, n, r),
                    "node": n.label,
                    **({"row": r + 1} if r is not None else {}),
                    "name": lab,
                }
                for n, r, lab, m in everything
                if m is not None and m.get("id") == wid
            ]
            ends[label] = {"id": wid, "used_at": places}
            ok = [
                p
                for p in places
                if p["where"]
                in (
                    ("earlier in this node", "upstream node")
                    if before
                    else ("later in this node", "downstream node")
                )
            ]
            if before:
                rows_here = [p["row"] for p in places if p["where"] == "earlier in this node"]
                if rows_here:
                    lo = max(lo, max(rows_here))
            else:
                rows_here = [p["row"] for p in places if p["where"] == "later in this node"]
                if rows_here:
                    hi = min(hi, min(rows_here) - 2)
            if not ok:
                problems.append(
                    f"The constraint's {label} wildcard must sit "
                    f"{'before' if before else 'after'} it "
                    f"(in this node or a node {'up' if before else 'down'} the chain); "
                    + (
                        "it isn't in the workflow."
                        if not places
                        else "it is only " + ", ".join(p["where"] for p in places) + "."
                    )
                )
        out["constraint"] = ends
    out["valid_rows"] = f"{lo + 1}..{hi + 1}" if lo <= hi else "none (see problems)"
    out["problems"] = problems
    out["why"] = (
        "The run is one pass, top to bottom and node by node down the chain: a module sees only "
        "what was written before it. The canvas checks and the constraint look-ahead also look "
        "DOWN the chain (a locked or filtered target narrows its source ahead of time; a warning "
        "can name a later node), but that never lets a module read a value written after it."
    )
    return out


# ── one variable, one row ────────────────────────────────────────────────


def row_names(node: Node) -> dict[str, str]:
    """A Context's rows: `_uid` → name."""
    return {
        str(m.get("_uid")): str((m.get("meta") or {}).get("name") or m.get("id"))
        for m in _rows(node)[0]
    }


def rows_named(graph: Graph, name: str) -> list[tuple[Node, str]]:
    """(node, row `_uid`) of every row with this name, library id or `_uid`."""
    low = name.strip().lower()
    return [
        (n, str(m.get("_uid")))
        for n in run_order(graph)
        if n.type == "WP_Context"
        for m in _rows(n)[0]
        if low
        in (
            str((m.get("meta") or {}).get("name") or "").lower(),
            str(m.get("id") or "").lower(),
            str(m.get("_uid") or "").lower(),
        )
    ]


def _places(graph: Graph) -> list[tuple[Node, int | None, str, bool, list[str], list[str]]]:
    """(node, row index, label, off, reads, writes) in run order. A node in
    CHAIN that isn't a Context is one place; so is each reader."""
    order = {n.id: i for i, n in enumerate(run_order(graph))}
    out = []
    for n, i, label, m in sorted(
        _producers(graph), key=lambda p: (order.get(p[0].id, 10**6), p[1] or 0)
    ):
        off = n.mode in (MUTE, BYPASS) or (m is not None and m.get("enabled") is False)
        if m is not None and i is not None:
            bundles = _rows(n)[1]
            off = off or any(
                b.get("enabled") is False and b.get("start_idx", 0) <= i <= b.get("end_idx", -1)
                for b in bundles
            )
        reads = module_reads(m) if m is not None else node_reads(n)
        writes = module_writes(m) if m is not None else node_writes(n)
        out.append((n, i, label, off, reads, writes))
    return out


def all_vars(graph: Graph) -> set[str]:
    return {v for p in _places(graph) for v in (*p[4], *p[5])}


def var_places(graph: Graph, var: str) -> list[dict[str, Any]]:
    """Where ``var`` is set and read, in run order."""
    out: list[dict[str, Any]] = []
    for n, i, label, off, reads, writes in _places(graph):
        for does, names in (("read", reads), ("set", writes)):
            if var in names:
                out.append(
                    {
                        "does": does,
                        "node": n.label,
                        "name": label,
                        "off": off,
                        **({"row": i + 1} if i is not None else {}),
                    }
                )
    return out

"""Load a saved (UI-format) ComfyUI workflow into a flat graph.

Subgraphs are expanded in place (inner node ids become ``"outer:inner"``,
as ComfyUI's own prompt does), links into and out of a subgraph are spliced
through its boundary, and promoted widgets (`properties.proxyWidgets`) are
written onto the inner node they stand for. Modes stay on the nodes: the
runner skips muted (2) nodes and passes bypassed (4) ones through.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from wp_agent.copies import value_list
from wp_agent.picture import workflow_text

MUTE, BYPASS = 2, 4
SUBGRAPH_IN, SUBGRAPH_OUT = -10, -20


class WorkflowError(ValueError):
    """The file isn't a saved ComfyUI workflow the runner can read."""


@dataclass
class Node:
    id: str
    type: str
    mode: int = 0
    title: str = ""
    inputs: list[dict[str, Any]] = field(default_factory=list)
    outputs: list[dict[str, Any]] = field(default_factory=list)
    widgets_values: Any = None
    #: The same values by name; the copy the canvas opens (`wp_agent.copies`).
    widgets_named: Any = None
    properties: dict[str, Any] = field(default_factory=dict)

    @property
    def label(self) -> str:
        return f"{self.title or self.type} #{self.id}"

    def input_index(self, name: str) -> int | None:
        for i, slot in enumerate(self.inputs):
            if slot.get("name") == name:
                return i
        return None


@dataclass(frozen=True)
class Link:
    id: str
    origin: str
    origin_slot: int
    target: str
    target_slot: int
    type: str = ""


@dataclass
class Graph:
    nodes: dict[str, Node]
    links: list[Link]
    _into: dict[tuple[str, int], Link] = field(default_factory=dict, repr=False)

    def __post_init__(self) -> None:
        self._into = {(lk.target, lk.target_slot): lk for lk in self.links}

    def link_into(self, node_id: str, slot: int) -> Link | None:
        return self._into.get((node_id, slot))

    def links_out(self, node_id: str) -> list[Link]:
        return [lk for lk in self.links if lk.origin == node_id]


def _link_tuple(raw: Any) -> tuple[Any, Any, int, Any, int, str] | None:
    if isinstance(raw, list) and len(raw) >= 5:
        return raw[0], raw[1], int(raw[2]), raw[3], int(raw[4]), str(raw[5]) if len(raw) > 5 else ""
    if isinstance(raw, dict) and "origin_id" in raw:
        return (raw.get("id"), raw["origin_id"], int(raw.get("origin_slot", 0)),
                raw.get("target_id"), int(raw.get("target_slot", 0)), str(raw.get("type", "")))
    return None


def _node(raw: dict[str, Any], node_id: str) -> Node:
    return Node(
        id=node_id,
        type=str(raw.get("type", "")),
        mode=int(raw.get("mode", 0) or 0),
        title=str(raw.get("title") or ""),
        inputs=[dict(s) for s in raw.get("inputs") or [] if isinstance(s, dict)],
        outputs=[dict(s) for s in raw.get("outputs") or [] if isinstance(s, dict)],
        widgets_values=raw.get("widgets_values"),
        widgets_named=raw.get("widgets_values_named"),
        properties=dict(raw.get("properties") or {}),
    )


# An endpoint is a concrete node id, or ("in"/"out", slot) on a subgraph's
# boundary while that level is being expanded.
_End = Any


def _expand(
    raw_nodes: list[Any], raw_links: list[Any], defs: dict[str, dict[str, Any]],
    prefix: str, depth: int,
) -> tuple[dict[str, Node], list[tuple[_End, int, _End, int, str]]]:
    if depth > 16:
        raise WorkflowError("subgraphs nested deeper than 16 levels")
    nodes: dict[str, Node] = {}
    inner: dict[str, tuple[dict[str, Node], list[tuple[_End, int, _End, int, str]]]] = {}
    for raw in raw_nodes:
        if not isinstance(raw, dict) or "id" not in raw:
            continue
        nid = f"{prefix}{raw['id']}"
        node = _node(raw, nid)
        sub = defs.get(node.type)
        if sub is None:
            nodes[nid] = node
            continue
        sub_nodes, sub_links = _expand(
            sub.get("nodes") or [], sub.get("links") or [], defs, f"{nid}:", depth + 1,
        )
        _promote_widgets(node, sub_nodes, f"{nid}:")
        if node.mode in (MUTE, BYPASS):  # the instance's mode rules its insides
            for n in sub_nodes.values():
                n.mode = node.mode if n.mode == 0 else n.mode
        inner[nid] = (sub_nodes, sub_links)
        nodes.update(sub_nodes)

    def end(node_id: Any) -> _End:
        if node_id in (SUBGRAPH_IN, str(SUBGRAPH_IN)):
            return "in"
        if node_id in (SUBGRAPH_OUT, str(SUBGRAPH_OUT)):
            return "out"
        return f"{prefix}{node_id}"

    edges: list[tuple[_End, int, _End, int, str]] = []
    for raw in raw_links:
        t = _link_tuple(raw)
        if t is None:
            continue
        _lid, o, oslot, tgt, tslot, ltype = t
        edges.append((end(o), oslot, end(tgt), tslot, ltype))
    # Splice every subgraph instance's boundary.
    for nid, (_sub_nodes, sub_links) in inner.items():
        spliced: list[tuple[_End, int, _End, int, str]] = []
        for o, oslot, tgt, tslot, ltype in edges:
            if tgt == nid:  # into the instance: on to whatever reads that input inside
                spliced += [(o, oslot, t2, ts2, lt2) for (o2, os2, t2, ts2, lt2) in sub_links
                            if o2 == "in" and os2 == tslot]
            elif o == nid:  # out of the instance: from whatever feeds that output inside
                spliced += [(o2, os2, tgt, tslot, ltype) for (o2, os2, t2, ts2, _lt) in sub_links
                            if t2 == "out" and ts2 == oslot]
            else:
                spliced.append((o, oslot, tgt, tslot, ltype))
        spliced += [e for e in sub_links if e[0] != "in" and e[2] != "out"]
        edges = spliced
    return nodes, edges


def _promote_widgets(instance: Node, inner: dict[str, Node], prefix: str) -> None:
    """Write a subgraph instance's promoted widget values onto the inner nodes."""
    proxies = instance.properties.get("proxyWidgets")
    values = value_list(instance.widgets_values, instance.widgets_named)
    if not isinstance(proxies, list):
        return
    for i, pair in enumerate(proxies):
        if not (isinstance(pair, list) and len(pair) == 2 and i < len(values)):
            continue
        target = inner.get(f"{prefix}{pair[0]}")
        if target is not None:
            target.properties.setdefault("__promoted__", {})[str(pair[1])] = values[i]


def load_workflow_file(path: str | Path) -> Graph:
    """The workflow saved at ``path`` (a .json, or a .png ComfyUI made). For the
    command line only: a route must never open a path a request names."""
    try:
        file = Path(path)
        data = json.loads(workflow_text(file.read_bytes()) if file.suffix.lower() == ".png"
                          else file.read_text(encoding="utf-8"))
    except OSError as exc:
        raise WorkflowError(f"can't read {path}: {exc}") from exc
    return load_workflow(data)


def load_workflow(data: Any) -> Graph:
    """A saved workflow (its parsed JSON) as a flat `Graph`. Never opens a
    file: routes hand it what a request sent (`load_workflow_file` reads one)."""
    if not isinstance(data, dict) or not isinstance(data.get("nodes"), list):
        raise WorkflowError(
            "not a saved ComfyUI workflow: expected an object with a 'nodes' list "
            "(save it from ComfyUI with Workflow > Save, not Export (API))"
        )
    defs = {
        str(s.get("id")): s
        for s in (data.get("definitions") or {}).get("subgraphs") or []
        if isinstance(s, dict) and s.get("id")
    }
    nodes, edges = _expand(data["nodes"], data.get("links") or [], defs, "", 0)
    links = [
        Link(f"L{i}", str(o), oslot, str(t), tslot, ltype)
        for i, (o, oslot, t, tslot, ltype) in enumerate(edges)
        if o in nodes and t in nodes
    ]
    return Graph(nodes=nodes, links=links)

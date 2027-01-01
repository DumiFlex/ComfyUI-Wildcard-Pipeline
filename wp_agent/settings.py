"""Run-only settings: the ``set`` of ``wp_workflow_run``, by row name.

``{"7.rain": true}`` runs the workflow with WP Toggles node 7's Rain switch
on, without a second copy of the file. A key is ``<node>.<input or widget>``
as before, or ``<node>.<row>`` for a row of WP Toggles, WP Slider, WP Seeds or
WP Context Injector; the node may be its title. A key that names nothing is
refused, since a run that quietly ignores a setting reads as a test of it.
"""
from __future__ import annotations

import copy
import json
from typing import Any

from wp_agent.edit import EditError
from wp_agent.icons import ROW_WIDGETS
from wp_agent.nodes import node_specs
from wp_agent.parts import Rows
from wp_agent.runner import _widget_values
from wp_agent.workflow import Graph, Node

#: The field a plain value sets, by kind of row.
_MAIN = {"toggle": "on", "slider": "value", "seed": "value", "row": "template"}


def _nodes(graph: Graph, ref: str) -> list[Node]:
    if ref in graph.nodes:
        return [graph.nodes[ref]]
    low = ref.strip().lower()
    return [n for n in graph.nodes.values() if low and (n.title or "").strip().lower() == low]


def _split(graph: Graph, key: str) -> tuple[Node, str]:
    """``node.rest``; the node part may hold dots when it is a title."""
    for i in [i for i, c in enumerate(key) if c == "."]:
        hits = _nodes(graph, key[:i])
        if len(hits) == 1:
            return hits[0], key[i + 1:]
        if hits:
            raise EditError(f"set {key!r}: {len(hits)} nodes have that title; use an id "
                            f"({', '.join(n.id for n in hits)}).")
    wp = [n.label for n in graph.nodes.values() if n.type in ROW_WIDGETS][:12]
    raise EditError(f"set {key!r} names no node. Write \"<node id or title>.<input or row>\""
                    + (f"; nodes with rows: {', '.join(wp)}." if wp else "."))


def _own_names(node: Node) -> set[str]:
    spec = node_specs().get(node.type)
    return {str(s.get("name")) for s in node.inputs} | (
        {*spec.widgets, *(i.name for i in spec.inputs)} if spec else set())


def expand(graph: Graph, given: dict[str, Any]) -> tuple[dict[str, Any], list[str]]:
    """``set`` as the runner takes it, and what each row setting did."""
    out: dict[str, Any] = {}
    by_row: dict[str, list[tuple[str, Any, str]]] = {}
    for key, value in given.items():
        key = str(key)
        if key in graph.nodes:  # a foreign node's one output
            out[key] = value
            continue
        node, rest = _split(graph, key)
        if rest in _own_names(node) or (rest.isdigit() and node.type not in ROW_WIDGETS):
            out[f"{node.id}.{rest}"] = value
        elif node.type in ROW_WIDGETS:
            by_row.setdefault(node.id, []).append((rest, value, key))
        else:
            names = sorted(_own_names(node) - {"control_after_generate"})
            raise EditError(f"set {key!r}: {node.label} has no {rest!r}. It has: "
                            f"{', '.join(names) or 'nothing to set'}.")
    said: list[str] = []
    for nid, items in by_row.items():
        said += _rows(graph.nodes[nid], items, out)
    return out, said


def expand_what_fits(graph: Graph, given: dict[str, Any]) -> tuple[dict[str, Any], list[str]]:
    """:func:`expand` for an earlier version of the file, which may lack a
    row or node that was added since: those are left out and named."""
    fits, missing = {}, []
    for key, value in given.items():
        try:
            expand(graph, {key: value})
            fits[key] = value
        except EditError:
            missing.append(str(key))
    return expand(graph, fits)[0], missing


def _rows(node: Node, items: list[tuple[str, Any, str]], out: dict[str, Any]) -> list[str]:
    widget = ROW_WIDGETS[node.type]
    spec = node_specs()[node.type]
    value = out.get(f"{node.id}.{widget}", _widget_values(node, spec).get(widget))
    stand = {"id": node.id, "type": node.type, "title": node.title,
             "widgets_values": {widget: copy.deepcopy(value)}}
    said = []
    rows = Rows({"nodes": [stand]}, {"node": node.id})
    for ref, v, key in items:
        try:
            row = rows.rows[rows.find(ref)]
            kind = rows.kind_of(row)
            if kind == "label":
                raise EditError("that is a group, not a row with a value.")
            fields = v if isinstance(v, dict) else {_MAIN[kind]: v}
            if kind == "seed" and not isinstance(v, dict):
                fields["mode"] = "fixed"
            if _MAIN[kind] in fields and "frames" not in fields:
                row.pop("frames", None)  # the value asked for, on every frame
                row.pop("locks", None)
            what = rows.set(row, fields)
            note = rows.tidy(row, fields)
        except EditError as exc:
            raise EditError(f"set {key!r}: {exc}") from exc
        said.append(f"{rows.name(row)} in {node.label}: {', '.join(what) or 'as saved'}{note}")
    rows.cfg["rows"] = rows.rows
    out[f"{node.id}.{widget}"] = json.dumps(rows.cfg, ensure_ascii=False)
    return said

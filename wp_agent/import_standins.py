"""Test Runner stand-ins copied from the nodes of a saved workflow.

Each WP node that has a stand-in (Loop, Toggles, Slider / 2D / 3D, Seeds,
Model Info, Context Injector) becomes a spec carrying the node's own widget
JSON as ``config``, so every setting comes along: values per frame,
negatives, words and text modes, templates, pads, groups. What only a wire
gives the node (an Injector socket, Model Info's family) is read from the
node feeding it when that is a plain widget (a primitive, a text box);
otherwise it is left for the user to fill in.
"""
from __future__ import annotations

import json
from typing import Any

from wp_agent.checks import widget_values
from wp_agent.workflow import Graph, Node, load_workflow

#: Node type → stand-in kind.
KINDS = {
    "WP_ContextLoop": "loop",
    "WP_Toggles": "toggles",
    "WP_Slider": "slider",
    "WP_Slider2D": "slider2d",
    "WP_Slider3D": "slider3d",
    "WP_Seeds": "seeds",
    "WP_ModelInfo": "model",
    "WP_ContextInjector": "injector",
}

_SKIP_INPUTS = {"upstream", "wp_rows"}

#: What an untitled node is called (its canvas name).
_NAMES = {
    "WP_ContextLoop": "WP Context Loop", "WP_Toggles": "WP Toggles", "WP_Slider": "WP Slider",
    "WP_Slider2D": "WP Slider 2D", "WP_Slider3D": "WP Slider 3D", "WP_Seeds": "WP Seeds",
    "WP_ModelInfo": "WP Model Info", "WP_ContextInjector": "WP Context Injector",
}


def _json(raw: Any) -> Any:
    if isinstance(raw, (dict, list)):
        return raw
    if isinstance(raw, str) and raw.strip():
        try:
            return json.loads(raw)
        except ValueError:
            return None
    return None


def _fed_value(graph: Graph, node: Node, name: str) -> tuple[bool, Any]:
    """``(wired, value)`` for an input: the value when the node feeding it
    is a plain widget node, else ``None``."""
    idx = node.input_index(name)
    if idx is None:
        return False, None
    link = graph.link_into(node.id, idx)
    if link is None:
        return False, None
    src = graph.nodes.get(link.origin)
    if src is None:
        return True, None
    raw = src.widgets_values
    values = list(raw.values()) if isinstance(raw, dict) else raw if isinstance(raw, list) else []
    first = next((v for v in values if isinstance(v, (str, int, float, bool))), None)
    if src.type.startswith("WP_") or first is None:
        return True, None
    return True, first


def _spec(graph: Graph, node: Node, kind: str) -> tuple[dict[str, Any], list[str]]:
    w = widget_values(node)
    notes: list[str] = []
    if kind == "loop":
        count = w.get("count")
        spec: dict[str, Any] = {
            "kind": "loop",
            "count": count if isinstance(count, int) and count >= 1 else 1,
            "seed": w.get("seed") if isinstance(w.get("seed"), int) else 0,
        }
        cfg = _json(w.get("wp_context_loop_config"))
        if isinstance(cfg, dict):
            spec["config"] = cfg
        wired, text = _fed_value(graph, node, "values")
        if isinstance(text, str) and text.strip():
            spec["values"] = [line for line in text.splitlines() if line.strip()]
        elif wired:
            notes.append("its values come from a wire; add them by hand")
        return spec, notes
    if kind == "toggles":
        return {"kind": kind, "config": _json(w.get("wp_toggles")) or {"rows": []}}, notes
    if kind in ("slider", "slider2d", "slider3d"):
        return {"kind": kind, "config": _json(w.get("wp_sliders")) or {"rows": []}}, notes
    if kind == "seeds":
        base = w.get("base_seed")
        return {"kind": kind, "config": _json(w.get("wp_seeds")) or {"rows": []},
                "base_seed": base if isinstance(base, int) else 0}, notes
    if kind == "model":
        spec = {"kind": kind, "family": "", "variant": "", "name": ""}
        for key in ("family", "variant", "name"):
            wired, value = _fed_value(graph, node, key)
            if value is not None:
                spec[key] = str(value)
        if not spec["family"]:
            notes.append("it reads the loaded model; type the family by hand")
        return spec, notes
    # injector
    cfg = _json(w.get("wp_rows")) or {"version": 1, "rows": []}
    inputs: dict[str, str] = {}
    for slot in node.inputs:
        name = str(slot.get("name") or "")
        if not name or name in _SKIP_INPUTS:
            continue
        wired, value = _fed_value(graph, node, name)
        if not wired:
            continue
        inputs[name] = "" if value is None else (
            ("true" if value else "false") if isinstance(value, bool) else str(value))
        if value is None:
            notes.append(f"{name} comes from another node; type what it would carry")
    return {"kind": kind, "config": cfg, "inputs": inputs}, notes


def standins_from_workflow(data: Any) -> list[dict[str, Any]]:
    """One entry per WP node that has a stand-in: ``{node, title, type,
    kind, spec, notes, off}`` (``off``: the node is muted or bypassed)."""
    graph = load_workflow(data)
    out: list[dict[str, Any]] = []
    for node in graph.nodes.values():
        kind = KINDS.get(node.type)
        if kind is None:
            continue
        spec, notes = _spec(graph, node, kind)
        title = node.title or _NAMES[node.type]
        spec["label"] = title
        out.append({
            "node": node.id, "title": title, "type": node.type, "kind": kind,
            "spec": spec, "notes": notes, "off": node.mode in (2, 4),
        })
    return out

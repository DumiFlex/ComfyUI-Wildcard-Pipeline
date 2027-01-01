"""Run a workflow's WP nodes headless, the way ComfyUI would.

Every server-side WP node runs its real ``execute`` (through the comfy_api
stub). The runner reproduces the parts of ComfyUI's executor WP relies on:

- list mapping: an ``is_output_list`` output (the Loop's frames) runs each
  downstream node once per item, in item order, all of one node's items
  before the next node; an ``is_input_list`` node gets whole lists;
- hidden inputs: ``unique_id`` and the API-format ``prompt`` (Context's
  backward look-ahead and Model Info read it);
- muted nodes (mode 2) feed nothing, bypassed ones (mode 4) pass their
  matching-type input through, Reroutes and PrimitiveNodes are followed.

Nothing outside WP runs: no model, sampler or image is ever loaded. A
value a WP node needs from another node pack (a seed node, a LoRA trigger
text, the image model) is read from that node's saved widgets when there is
an obvious one, else taken from ``overrides``; either way it is reported in
``needs`` so the caller knows what was guessed.
"""
from __future__ import annotations

import asyncio
import copy
import inspect
import json
from dataclasses import dataclass, field
from types import SimpleNamespace
from typing import Any

from wp_agent.copies import named_values, value_list
from wp_agent.nodes import FRONTEND_ONLY, NodeSpec, node_specs
from wp_agent.workflow import BYPASS, MUTE, Graph, Node

# WP nodes that need images to do anything. The Image Filter is stood in
# for (every frame passes); the Label & Grid is skipped.
IMAGE_ONLY = {"WP_LabelGrid"}
STANDIN = {"WP_ImageFilter"}

_PY_TYPES: dict[str, tuple[type, ...]] = {
    "INT": (int,), "FLOAT": (float, int), "STRING": (str,), "BOOLEAN": (bool,),
}


class NeedsInput(Exception):
    """A required input has no value the runner can find."""


@dataclass
class RunResult:
    outputs: list[dict[str, Any]] = field(default_factory=list)
    contexts: list[dict[str, Any]] = field(default_factory=list)
    needs: list[dict[str, Any]] = field(default_factory=list)
    skipped: list[dict[str, Any]] = field(default_factory=list)
    errors: list[dict[str, Any]] = field(default_factory=list)
    #: What each WP File Name gave, one name per frame.
    file_names: list[dict[str, Any]] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        return {
            "outputs": self.outputs, "contexts": self.contexts, "needs": self.needs,
            "skipped": self.skipped, "errors": self.errors, "file_names": self.file_names,
        }


def _widget_values(node: Node, spec: NodeSpec) -> dict[str, Any]:
    """The saved values by name, as the canvas opens them (`wp_agent.copies`)."""
    values = named_values(node.widgets_values, node.widgets_named, spec.widgets)
    values.update(node.properties.get("__promoted__") or {})
    return values


def _coerce(value: Any, type_name: str) -> Any:
    if type_name == "INT" and isinstance(value, str) and value.strip().lstrip("-").isdigit():
        return int(value)
    if type_name == "FLOAT" and isinstance(value, str):
        try:
            return float(value)
        except ValueError:
            return value
    return value


class _Runner:
    def __init__(
        self, graph: Graph, overrides: dict[str, Any], model: dict[str, str],
        quiet: set[str] | None = None,
    ):
        self.g = graph
        self.quiet = quiet or set()
        self.overrides = {str(k): v for k, v in overrides.items()}
        self.model = model
        self.specs = node_specs()
        self.result = RunResult()
        self.cache: dict[str, list[list[Any]]] = {}  # node id -> per-output item lists
        self.failed: dict[str, str] = {}
        self.prompt = self._api_prompt()
        self._needs_seen: set[tuple[str, str]] = set()

    # -- API prompt (hidden `prompt`) -----------------------------------------
    def _api_prompt(self) -> dict[str, Any]:
        prompt: dict[str, Any] = {}
        for nid, node in self.g.nodes.items():
            if node.mode == MUTE or node.type in FRONTEND_ONLY or node.type == "Reroute":
                continue
            inputs: dict[str, Any] = {}
            spec = self.specs.get(node.type)
            if spec is not None:
                inputs.update({k: v for k, v in _widget_values(node, spec).items()
                               if k != "control_after_generate"})
            for i, slot in enumerate(node.inputs):
                src = self._source(nid, i)
                if src is not None:
                    inputs[str(slot.get("name"))] = [src[0], src[1]]
            prompt[nid] = {"class_type": node.type, "inputs": inputs}
        return prompt

    # -- link resolution -------------------------------------------------------
    def _source(self, node_id: str, slot: int, depth: int = 0) -> tuple[str, int] | None:
        """The (node, output slot) feeding ``node_id``'s input ``slot`` after
        Reroutes and bypassed nodes; None when nothing (or a muted node) does."""
        link = self.g.link_into(node_id, slot)
        if link is None or depth > 64:
            return None
        origin = self.g.nodes.get(link.origin)
        if origin is None or origin.mode == MUTE:
            return None
        if origin.type == "Reroute":
            return self._source(origin.id, 0, depth + 1)
        if origin.mode == BYPASS:
            out_type = ""
            if link.origin_slot < len(origin.outputs):
                out_type = str(origin.outputs[link.origin_slot].get("type", ""))
            for i, s in enumerate(origin.inputs):
                if out_type and s.get("type") in (out_type, "*"):
                    return self._source(origin.id, i, depth + 1)
            return None
        return origin.id, link.origin_slot

    # -- values ----------------------------------------------------------------
    def _need(self, node: Node, inp: str, source: Node | None, value: Any, how: str) -> None:
        key = (node.id, inp)
        if key in self._needs_seen:
            return
        self._needs_seen.add(key)
        if how == "override" and isinstance(value, str) and len(value) > 200:
            value = value[:200] + "…"  # a whole widget's JSON, which the caller just sent
        self.result.needs.append({
            "node": node.label, "input": inp,
            "from": source.label if source else None, "used": value, "how": how,
        })

    def _foreign_value(self, src: Node, slot: int, want: str, node: Node, inp: str) -> Any:
        for key in (f"{src.id}.{slot}", src.id, f"{node.id}.{inp}"):
            if key in self.overrides:
                self._need(node, inp, src, self.overrides[key], "override")
                return self.overrides[key]
        types = _PY_TYPES.get(want)
        candidates = value_list(src.widgets_values, src.widgets_named)
        state = src.properties.get("seedState")
        if isinstance(state, str):
            try:
                state = json.loads(state)
            except ValueError:
                state = None
        if isinstance(state, dict) and "seed" in state:
            candidates.insert(0, state["seed"])
        if types:
            for v in candidates:
                v = _coerce(v, want)
                if isinstance(v, types) and not (want != "BOOLEAN" and isinstance(v, bool)):
                    self._need(node, inp, src, v, "read from its saved widget")
                    return v
        raise NeedsInput(
            f"{node.label} input '{inp}' comes from {src.label} ({src.type}), which the "
            f"headless run can't execute. Pass overrides={{'{node.id}.{inp}': <value>}}."
        )

    def _input_items(self, node: Node, spec: NodeSpec) -> dict[str, list[Any]]:
        widgets = _widget_values(node, spec)
        out: dict[str, list[Any]] = {}
        for inp in spec.inputs:
            idx = node.input_index(inp.name)
            src = self._source(node.id, idx) if idx is not None else None
            override = self.overrides.get(f"{node.id}.{inp.name}")
            if override is not None:
                out[inp.name] = [override]
                if f"{node.id}.{inp.name}" not in self.quiet:
                    self._need(node, inp.name, None, override, "override")
            elif src is not None:
                src_node = self.g.nodes[src[0]]
                if src_node.type in self.specs or src_node.type in STANDIN:
                    items = self._outputs(src_node)[src[1]]
                    if items is None:
                        if not inp.optional:
                            raise NeedsInput(
                                f"{node.label} input '{inp.name}': {src_node.label} gave nothing")
                        continue
                    out[inp.name] = items
                elif src_node.type == "PrimitiveNode" or src_node.type.startswith("Primitive"):
                    seq = value_list(src_node.widgets_values, src_node.widgets_named)
                    out[inp.name] = [_coerce(seq[0], inp.type)] if seq else []
                elif inp.type in _PY_TYPES or inp.name in ("family", "variant", "name"):
                    out[inp.name] = [
                        self._foreign_value(src_node, src[1], inp.type, node, inp.name)]
                elif not inp.optional:
                    raise NeedsInput(
                        f"{node.label} input '{inp.name}' ({inp.type}) comes from "
                        f"{src_node.label}, which the headless run doesn't execute."
                    )
                # optional foreign wires (a MODEL, an IMAGE) stay unwired
            elif inp.widget and inp.name in widgets:
                out[inp.name] = [_coerce(widgets[inp.name], inp.type)]
            elif not inp.optional:
                raise NeedsInput(f"{node.label} input '{inp.name}' is not wired and has no value")
        if spec.accept_all:
            self._extra_inputs(node, spec, out)
        if node.type == "WP_ModelInfo":
            for k in ("family", "variant", "name"):
                if self.model.get(k):
                    out[k] = [self.model[k]]
                    self._need(node, k, None, self.model[k], "model setting")
        return out

    def _extra_inputs(self, node: Node, spec: NodeSpec, out: dict[str, list[Any]]) -> None:
        """The wired inputs a node takes without declaring them (WP Context
        Injector rows). A row fed by a node the headless run can't execute (a
        LoRA Manager trigger-word node) runs empty and is listed in `needs`
        with what to pass, instead of surfacing later as "Unknown variable"."""
        declared = {i.name for i in spec.inputs}
        for idx, slot in enumerate(node.inputs):
            name = str(slot.get("name", ""))
            if not name or name in declared:
                continue
            key = f"{node.id}.{name}"
            if key in self.overrides:
                out[name] = [self.overrides[key]]
                if key not in self.quiet:
                    self._need(node, name, None, self.overrides[key], "override")
                continue
            src = self._source(node.id, idx)
            if src is None:
                continue
            src_node = self.g.nodes[src[0]]
            if src_node.type in self.specs or src_node.type in STANDIN:
                items = self._outputs(src_node)[src[1]]
                if items:
                    out[name] = items
                continue
            want = str(slot.get("type", "")) or "STRING"
            try:
                out[name] = [self._foreign_value(src_node, src[1], want, node, name)]
            except NeedsInput:
                out[name] = [""]
                self._need(
                    node, name, src_node, "",
                    f"{src_node.label} ({src_node.type}) can't run headless, so this row "
                    f"ran empty; pass overrides={{'{key}': <value>}}",
                )

    def _outputs(self, node: Node) -> list[list[Any] | None]:
        if node.id in self.cache:
            return self.cache[node.id]  # type: ignore[return-value]
        if node.id in self.failed:
            raise NeedsInput(self.failed[node.id])
        try:
            outs = self._run(node)
        except NeedsInput as exc:
            self.failed[node.id] = str(exc)
            raise
        self.cache[node.id] = outs  # type: ignore[assignment]
        return outs

    def _run(self, node: Node) -> list[list[Any] | None]:
        if node.type in STANDIN:
            return self._image_filter(node)
        spec = self.specs[node.type]
        items = self._input_items(node, spec)
        cls = type(spec.cls.__name__, (spec.cls,), {
            "hidden": SimpleNamespace(unique_id=node.id, prompt=self.prompt, extra_pnginfo=None),
        })
        calls: list[dict[str, Any]]
        if spec.is_input_list:
            calls = [items]
        else:
            n = max((len(v) for v in items.values()), default=1) or 1
            calls = [{k: v[min(i, len(v) - 1)] for k, v in items.items() if v} for i in range(n)]
        outs: list[list[Any]] = [[] for _ in spec.outputs]
        for kwargs in calls:
            try:
                ret = cls.execute(**kwargs)
                if inspect.isawaitable(ret):
                    ret = asyncio.run(ret)  # type: ignore[arg-type]
            except NeedsInput:
                raise
            except Exception as exc:  # noqa: BLE001 - report, don't crash the run
                self.result.errors.append(
                    {"node": node.label, "error": f"{type(exc).__name__}: {exc}"})
                raise NeedsInput(f"{node.label} failed: {exc}") from exc
            args = getattr(ret, "args", ret if isinstance(ret, tuple) else (ret,))
            for i, o in enumerate(spec.outputs):
                if i >= len(args):
                    continue
                if o.is_list and isinstance(args[i], list):
                    outs[i].extend(args[i])
                else:
                    outs[i].append(args[i])
        return outs  # type: ignore[return-value]

    def _image_filter(self, node: Node) -> list[list[Any] | None]:
        """Every frame passes the picker: each output carries its same-named input."""
        outs: list[list[Any] | None] = []
        for o in node.outputs:
            name = str(o.get("name", ""))
            idx = node.input_index(name)
            src = self._source(node.id, idx) if idx is not None else None
            if src is None:
                outs.append(None)
                continue
            src_node = self.g.nodes[src[0]]
            if src_node.type in self.specs or src_node.type in STANDIN:
                outs.append(self._outputs(src_node)[src[1]])
            else:
                outs.append(None)
        return outs

    # -- driver ----------------------------------------------------------------
    def run(self) -> RunResult:
        from wp_agent.explain import run_order

        # In chain order, so "the last Context" is the last one and each
        # node's values can be read as what it added to the one before.
        for node in run_order(self.g):
            if node.mode in (MUTE, BYPASS):
                continue
            if node.type in IMAGE_ONLY:
                self.result.skipped.append({"node": node.label, "reason": "needs images"})
                continue
            if node.type not in self.specs and node.type not in STANDIN:
                continue
            try:
                outs = self._outputs(node)
            except NeedsInput as exc:
                if not any(s["node"] == node.label for s in self.result.skipped):
                    self.result.skipped.append({"node": node.label, "reason": str(exc)})
                continue
            self._report(node, outs)
        return self.result

    def _report(self, node: Node, outs: list[list[Any] | None]) -> None:
        if node.type == "WP_PromptAssembler":
            prompts = outs[0] or []
            feeds = [self.g.nodes[lk.target] for lk in self.g.links_out(node.id)]
            cleaned = any(n.type == "WP_PromptCleaner" and n.mode == 0 for n in feeds)
            negs = outs[1] if len(outs) > 1 and outs[1] else []
            self.result.outputs.append({
                "node": node.label, "type": node.type, "cleaned": cleaned,
                "frames": [
                    {"frame": i, "positive": p, "negative": negs[i] if i < len(negs) else ""}
                    for i, p in enumerate(prompts)
                ],
            })
        elif node.type == "WP_FileName":
            self.result.file_names.append({"node": node.label, "names": list(outs[0] or [])})
        elif node.type == "WP_PromptCleaner":
            negs = outs[1] if len(outs) > 1 and outs[1] else []
            self.result.outputs.append({
                "node": node.label, "type": node.type, "cleaned": False,
                "frames": [
                    {"frame": i, "positive": p, "negative": negs[i] if i < len(negs) else ""}
                    for i, p in enumerate(outs[0] or [])
                ],
            })
        elif node.type != "WP_ContextLoop" and any(
            o.type == "PIPELINE_CONTEXT" for o in self.specs[node.type].outputs
        ) if node.type in self.specs else False:
            slot = next(i for i, o in enumerate(self.specs[node.type].outputs)
                        if o.type == "PIPELINE_CONTEXT")
            frames = []
            for i, payload in enumerate(outs[slot] or []):
                ctx = getattr(payload, "context", {}) or {}
                debug = getattr(payload, "debug", {}) or {}
                frames.append({
                    "frame": i,
                    "vars": {k: v for k, v in ctx.items() if not str(k).startswith("__")},
                    "warnings": [_warning(w) for w in debug.get("__wp_warnings__") or []
                                 if _node_of(w) in (None, node.id)],
                })
            self.result.contexts.append({"node": node.label, "frames": frames})


def _node_of(w: Any) -> Any:
    return w.get("node_id") if isinstance(w, dict) else None


def _warning(w: Any) -> dict[str, Any]:
    if not isinstance(w, dict):
        return {"message": str(w)}
    return {k: w[k] for k in ("type", "message", "module_id", "severity") if k in w}


# Seed widgets a "next run" moves on, by node type.
SEED_WIDGETS = {
    "WP_Context": "seed", "WP_ContextLoop": "seed",
    "WP_Seeds": "base_seed", "WP_SeedList": "base_seed",
}


def run_workflow(
    graph: Graph, *, overrides: dict[str, Any] | None = None,
    model: dict[str, str] | None = None, run: int = 0,
    modes: dict[str, int] | None = None, quiet: set[str] | None = None,
) -> RunResult:
    """Run every WP node of ``graph`` once (one queue press).

    ``run`` > 0 stands for a later queue press: every WP seed widget is moved
    on by ``run`` (unless ``overrides`` pins it), so runs 0..N-1 sample N
    different rolls of the same workflow. ``modes`` sets node modes for this
    run only (``{"12": 0}`` runs a muted node 12), as a Toggles chip would.
    ``quiet`` names overrides the caller reports itself."""
    if modes:
        graph = copy.deepcopy(graph)
        for nid, mode in modes.items():
            if str(nid) in graph.nodes:
                graph.nodes[str(nid)].mode = int(mode)
    ov = dict(overrides or {})
    if run:
        specs = node_specs()
        for node in graph.nodes.values():
            name = SEED_WIDGETS.get(node.type)
            spec = specs.get(node.type)
            if name is None or spec is None or f"{node.id}.{name}" in ov:
                continue
            idx = node.input_index(name)
            if idx is not None and graph.link_into(node.id, idx) is not None:
                continue  # wired: the source decides
            value = _coerce(_widget_values(node, spec).get(name, 0), "INT")
            if isinstance(value, int):
                ov[f"{node.id}.{name}"] = value + run
    moved = set(ov) - set(overrides or {})  # moved seeds are no guess
    return _Runner(graph, ov, model or {}, moved | (quiet or set())).run()

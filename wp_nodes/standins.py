"""Node stand-ins for the Test Runner and the agent tools.

A stand-in is a WP node the scenario pretends sits upstream of the module
stack: a Context Loop (frames), WP Toggles, a Slider / 2D / 3D, WP Seeds,
WP Model Info, or plain values (what an Injector or an earlier Context would
pass in). Each runs the node's own ``execute`` on its widget JSON, so the
frames and variables the stack sees are exactly what the canvas would give it.

``build_frames`` returns one upstream payload per frame (one when there is no
Loop), as ``{"context": {...}, "internals": {...}}``, ready for
``engine.scenario.run_scenario(frames=...)``.

Spec shapes (``kind`` + either the node's own widget value under ``config``
or a shorthand):

- ``{"kind": "loop", "count": 4, "seed": 0, "config": {...}, "values": [...]}``
- ``{"kind": "toggles", "rows": [{"var": "rain", "on": true}]}``
- ``{"kind": "slider", "rows": [{"var": "age", "value": 30, "min": 18, "max": 80}]}``
  (also ``slider2d`` / ``slider3d`` with the node's own ``config``)
- ``{"kind": "seeds", "rows": [{"name": "pose", "seed": 7}], "use": "pose"}``
  (``use``: the row the stack takes its seed from, like a Context set to
  "Seed from: pose"; see ``seed_from_of``)
- ``{"kind": "model", "family": "sdxl", "variant": "illustrious", "name": "x.safetensors"}``
- ``{"kind": "values", "values": {"subject": "a cat"}}``
- ``{"kind": "injector", "config": {...wp_rows}, "inputs": {"input_0": "a cat"}}``
  (``inputs``: what each socket would carry; a template, negative or general
  row works as on the canvas)

A stand-in can also sit BETWEEN modules of the stack, where a node would sit
between two WP Contexts: ``run_between`` runs it on the context the modules
above it left (``context_payload``), and the modules below it go on from what
it hands over. A Loop always comes first.
"""
from __future__ import annotations

import dataclasses
import json
from types import SimpleNamespace
from typing import Any

MAX_STANDINS = 12
MAX_FRAMES = 999
KINDS = (
    "loop", "toggles", "slider", "slider2d", "slider3d", "seeds", "model", "values", "injector",
)


class StandinError(ValueError):
    """A stand-in spec that can't run."""


def _cfg(spec: dict[str, Any]) -> dict[str, Any] | None:
    raw = spec.get("config")
    if raw is None:
        return None
    if isinstance(raw, str):
        try:
            raw = json.loads(raw) if raw.strip() else {}
        except ValueError as exc:
            raise StandinError(f"{spec['kind']}: config is not JSON ({exc})") from exc
    if not isinstance(raw, dict):
        raise StandinError(f"{spec['kind']}: config must be an object")
    return raw


def _rows(spec: dict[str, Any]) -> list[dict[str, Any]]:
    rows = spec.get("rows") or []
    if not isinstance(rows, list) or not all(isinstance(r, dict) for r in rows):
        raise StandinError(f"{spec['kind']}: rows must be a list of objects")
    return rows


def _var(row: dict[str, Any], kind: str) -> str:
    var = str(row.get("var") or "").strip().lstrip("$")
    if not var:
        raise StandinError(f"{kind}: every row needs a var")
    return var


def toggles_config(spec: dict[str, Any]) -> dict[str, Any]:
    cfg = _cfg(spec)
    if cfg is not None:
        return cfg
    rows = []
    for i, r in enumerate(_rows(spec)):
        row: dict[str, Any] = {"kind": "toggle", "id": f"t{i}", "var": _var(r, "toggles"),
                               "on": r.get("on") is not False}
        for key in ("value", "off_value", "negative", "off_negative", "frames"):
            if key in r:
                row[key] = r[key]
        rows.append(row)
    return {"mode": "any", "rows": rows}


def slider_config(spec: dict[str, Any]) -> dict[str, Any]:
    cfg = _cfg(spec)
    if cfg is not None:
        return cfg
    rows = []
    for i, r in enumerate(_rows(spec)):
        value = r.get("value", 0)
        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise StandinError("slider: value must be a number")
        lo = r.get("min", min(0, value))
        hi = r.get("max", max(1, value))
        decimals = r.get("decimals", 0 if float(value).is_integer() else 2)
        row: dict[str, Any] = {"kind": "slider", "id": f"s{i}", "var": _var(r, "slider"),
                               "value": value, "min": lo, "max": hi, "decimals": decimals}
        for key in ("mode", "text", "words", "frames", "step", "negative"):
            if key in r:
                row[key] = r[key]
        rows.append(row)
    return {"rows": rows}


def seeds_config(spec: dict[str, Any]) -> dict[str, Any]:
    cfg = _cfg(spec)
    if cfg is not None:
        return cfg
    rows = []
    for i, r in enumerate(_rows(spec)):
        name = str(r.get("name") or "").strip()
        seed = r.get("seed", 0)
        if not name or not isinstance(seed, int) or isinstance(seed, bool) or seed < 0:
            raise StandinError("seeds: every row needs a name and a seed (whole number ≥ 0)")
        rows.append({"kind": "seed", "id": f"r{i}", "name": name, "mode": "fixed",
                     "value": seed, "per_frame": r.get("per_frame", "same")})
    return {"rows": rows}


def loop_config(spec: dict[str, Any]) -> dict[str, Any]:
    cfg = _cfg(spec)
    if cfg is not None:
        return cfg
    return {"strategy": "hash_index", "override_seed": spec.get("override_seed") is True,
            "iteration_var_name": str(spec.get("var") or "iteration")}


def _node(type_name: str) -> Any:
    from wp_nodes.context_loop import WPContextLoop
    from wp_nodes.injector_node import WPContextInjector
    from wp_nodes.model_info_node import WPModelInfo
    from wp_nodes.seeds_node import WPSeeds
    from wp_nodes.slider2d_node import WPSlider2D
    from wp_nodes.slider3d_node import WPSlider3D
    from wp_nodes.slider_node import WPSlider
    from wp_nodes.toggles_node import WPToggles

    cls = {
        "loop": WPContextLoop, "toggles": WPToggles, "slider": WPSlider,
        "slider2d": WPSlider2D, "slider3d": WPSlider3D, "seeds": WPSeeds, "model": WPModelInfo,
        "injector": WPContextInjector,
    }[type_name]
    # Nodes read `cls.hidden` (unique_id / prompt) the way the executor sets it.
    return type(cls.__name__, (cls,), {
        "hidden": SimpleNamespace(unique_id=f"standin-{type_name}", prompt={}, extra_pnginfo=None),
    })


def _validate(standins: Any, *, first: bool = True) -> list[dict[str, Any]]:
    if standins is None:
        return []
    if not isinstance(standins, list) or not all(isinstance(s, dict) for s in standins):
        raise StandinError("standins must be a list of objects")
    if len(standins) > MAX_STANDINS:
        raise StandinError(f"at most {MAX_STANDINS} stand-ins")
    for i, s in enumerate(standins):
        if s.get("kind") not in KINDS:
            raise StandinError(f"stand-in {i + 1}: kind must be one of {', '.join(KINDS)}")
        if s["kind"] == "loop" and (i != 0 or not first):
            raise StandinError("a loop stand-in must come first (a Loop has no context input)")
    return standins


def _args(ret: Any) -> Any:
    args = getattr(ret, "args", ret)
    return args[0] if isinstance(args, (tuple, list)) else args


def injector_rows(spec: dict[str, Any]) -> str:
    cfg = _cfg(spec)
    return json.dumps(cfg if cfg is not None else {"version": 1, "rows": []})


def run_one(spec: dict[str, Any], up: Any) -> Any:
    """Run one (non-Loop) stand-in on one upstream payload (or None)."""
    from wp_nodes.types import ContextPayload

    kind = spec["kind"]
    if kind == "values":
        vals = spec.get("values") or {}
        if not isinstance(vals, dict):
            raise StandinError("values: values must be an object of $var → text")
        base = up if up is not None else ContextPayload()
        ctx = {**base.context, **{str(k).lstrip("$"): "" if v is None else str(v)
                                  for k, v in vals.items()}}
        return dataclasses.replace(base, context=ctx)
    if kind == "toggles":
        return _args(_node("toggles").execute(
            upstream=up, wp_toggles=json.dumps(toggles_config(spec))))
    if kind in ("slider", "slider2d", "slider3d"):
        return _args(_node(kind).execute(upstream=up, wp_sliders=json.dumps(slider_config(spec))))
    if kind == "seeds":
        return _args(_node("seeds").execute(
            upstream=up, base_seed=int(spec.get("base_seed", 0) or 0),
            wp_seeds=json.dumps(seeds_config(spec))))
    if kind == "model":
        return _args(_node("model").execute(
            upstream=up, model=None,
            family=str(spec.get("family") or ""), variant=str(spec.get("variant") or ""),
            name=str(spec.get("name") or ""), wp_model_info=""))
    if kind == "injector":
        inputs = spec.get("inputs") or {}
        if not isinstance(inputs, dict) or not all(isinstance(k, str) for k in inputs):
            raise StandinError("injector: inputs must be an object of socket name → value")
        slots = {k: v for k, v in inputs.items() if v is not None}
        return _args(_node("injector").execute(wp_rows=injector_rows(spec), upstream=up, **slots))
    raise StandinError(f"a {kind} stand-in can't run here")


def context_payload(ctx: dict[str, Any]) -> dict[str, Any]:
    """What a WP Context hands the next node, from its run's ctx."""
    from wp_nodes.types import frame0_payload

    return frame0_payload(ctx)


def run_between(standins: Any, payload: dict[str, Any]) -> dict[str, Any]:
    """Run stand-ins that sit between stack modules on one frame's payload
    (``{"context", "internals"}``, see ``context_payload``)."""
    from wp_nodes.types import ContextPayload

    specs = _validate(standins, first=False)
    up: Any = ContextPayload(context=dict(payload.get("context") or {}), debug={},
                             internals=dict(payload.get("internals") or {}))
    for spec in specs:
        if spec["kind"] == "loop":
            raise StandinError("a Loop has no context input, so it must come first")
        up = run_one(spec, up)
    return {"context": dict(up.context), "internals": dict(up.internals)}


def build_frames(standins: Any) -> list[dict[str, Any]]:
    """Run the stand-ins in order; one ``{context, internals}`` per frame."""
    specs = _validate(standins)
    frames: list[Any] = [None]
    for spec in specs:
        kind = spec["kind"]
        if kind == "loop":
            count = spec.get("count", 1)
            whole = isinstance(count, int) and not isinstance(count, bool)
            if not whole or not 1 <= count <= MAX_FRAMES:
                raise StandinError(f"loop: count must be 1..{MAX_FRAMES}")
            values = spec.get("values")
            if values is not None and not (isinstance(values, list)
                                           and all(isinstance(v, str) for v in values)):
                raise StandinError("loop: values must be a list of strings")
            ret = _node("loop").execute(
                seed=int(spec.get("seed", 0) or 0), count=count,
                wp_context_loop_config=json.dumps(loop_config(spec)),
                values="\n".join(values) if values else None,
            )
            out = _args(ret)
            frames = list(out) if isinstance(out, list) else [out]
            continue
        frames = [run_one(spec, up) for up in frames]
    out: list[dict[str, Any]] = []
    for f in frames:
        if f is None:
            out.append({"context": {}, "internals": {}})
        else:
            out.append({"context": dict(f.context), "internals": dict(f.internals)})
    return out


def check_standins(standins: Any) -> None:
    """Raise :class:`StandinError` when the specs can't run (runs them once)."""
    build_frames(standins)
    seed_from_of(standins)


def seed_from_of(standins: Any) -> str:
    """The stack's "Seed from": ``row:<name>`` when a Seeds stand-in says
    which row it ``use``s, else ``auto``."""
    for spec in _validate(standins):
        use = spec.get("use") if spec["kind"] == "seeds" else None
        if use in (None, ""):
            continue
        if not isinstance(use, str):
            raise StandinError("seeds: use must be a row name")
        names = {str(r.get("name") or "").strip().casefold() for r in _rows(spec)}
        cfg = _cfg(spec)
        if cfg is not None:
            names |= {str(r.get("name") or "").strip().casefold()
                      for r in cfg.get("rows") or [] if isinstance(r, dict)}
        if use.strip().casefold() not in names:
            raise StandinError(f"seeds: use names row {use!r}, which the stand-in doesn't have")
        return f"row:{use.strip()}"
    return "auto"

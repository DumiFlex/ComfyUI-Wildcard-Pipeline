"""The WP node classes, importable without ComfyUI.

Installs the `comfy_api` stub (`wp_agent/comfy_stub.py`) when the real one
is missing, then imports each node module directly. The package
`__init__.py` is never executed: it prunes assets and relocates the
library on import, which a headless run must not do.
"""
from __future__ import annotations

import importlib
import importlib.util
import sys
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent

NODE_MODULES = (
    "assembler_node", "context_loop", "context_node", "debug_node", "file_name_node",
    "image_filter_node", "injector_node", "label_grid_node", "model_info_node",
    "prompt_cleaner", "seed_list", "seeds_node", "slider2d_node",
    "slider3d_node", "slider_node", "toggles_node", "var_to_bool",
    "var_to_choice", "var_to_float", "var_to_int",
)

# Value widgets a saved workflow stores in `widgets_values`.
_VALUE_TYPES = {"INT", "FLOAT", "BOOLEAN", "STRING", "COMBO"}

# Frontend-only WP nodes: nothing runs on the server.
FRONTEND_ONLY = {"WP_Note", "WP_Bookmark", "WP_NodeGroup", "WP_ModeRelay"}


def install_stub() -> None:
    """Make `comfy_api.latest` importable (the stub, unless ComfyUI's own is)."""
    if str(ROOT) not in sys.path:
        sys.path.insert(0, str(ROOT))
    if "comfy_api" in sys.modules or importlib.util.find_spec("comfy_api") is not None:
        return
    from wp_agent import comfy_stub as stub

    sys.modules["comfy_api"] = stub  # type: ignore[assignment]
    sys.modules["comfy_api.latest"] = stub  # type: ignore[assignment]
    sys.modules["comfy_api.latest._io"] = stub.io._io  # type: ignore[assignment]


@dataclass(frozen=True)
class InputSpec:
    name: str
    type: str
    optional: bool
    widget: bool


@dataclass(frozen=True)
class OutputSpec:
    name: str
    type: str
    is_list: bool


@dataclass(frozen=True)
class NodeSpec:
    node_id: str
    cls: Any
    inputs: tuple[InputSpec, ...]
    outputs: tuple[OutputSpec, ...]
    widgets: tuple[str, ...]  # `widgets_values` order, incl. control_after_generate
    is_input_list: bool
    hidden: tuple[str, ...]
    #: Takes wired inputs it doesn't declare (the Context Injector's
    #: `input_N` slots, added on the canvas).
    accept_all: bool = False


def _type_of(slot: Any) -> str:
    """A slot's type: the stub's `type_name`, or ComfyUI's own `get_io_type()` / `io_type`
    (when ComfyUI's comfy_api is the one importable, e.g. under its embedded Python)."""
    found = getattr(slot, "type_name", "") or getattr(slot, "_io_type", "")
    if not found:
        get = getattr(slot, "get_io_type", None)
        try:
            found = get() if callable(get) else getattr(slot, "io_type", "")
        except Exception:
            found = getattr(slot, "io_type", "")
    return str(found or "")


def _input_spec(slot: Any) -> tuple[InputSpec, list[str]]:
    name = getattr(slot, "id", None) or getattr(slot, "name", "")
    type_name = _type_of(slot)
    optional = bool(getattr(slot, "optional", False))
    socketless = getattr(slot, "socketless", None)
    force = bool(getattr(slot, "force_input", False))
    if socketless is not None and type(slot).__name__ != "_Slot":
        widget = bool(socketless)  # a WidgetInput: a widget only when socketless
    else:
        widget = type_name in _VALUE_TYPES and not force
    widgets = [name] if widget else []
    if widget and getattr(slot, "control_after_generate", False):
        widgets.append("control_after_generate")
    return InputSpec(name, type_name, optional, widget), widgets


def _spec(cls: Any) -> NodeSpec:
    schema = cls.define_schema()
    inputs: list[InputSpec] = []
    widgets: list[str] = []
    for slot in schema.inputs:
        spec, names = _input_spec(slot)
        inputs.append(spec)
        widgets.extend(names)
    outputs = tuple(
        OutputSpec(
            str(getattr(o, "name", "") or getattr(o, "id", "")),
            _type_of(o),
            bool(getattr(o, "is_output_list", False)),
        )
        for o in schema.outputs
    )
    return NodeSpec(
        node_id=schema.node_id, cls=cls, inputs=tuple(inputs), outputs=outputs,
        widgets=tuple(widgets), is_input_list=bool(getattr(schema, "is_input_list", False)),
        hidden=tuple(str(h) for h in (schema.hidden or [])),
        accept_all=bool(getattr(schema, "accept_all_inputs", False)),
    )


@lru_cache(maxsize=1)
def node_specs() -> dict[str, NodeSpec]:
    """Every server-side WP node by its type id (`WP_Context` …)."""
    install_stub()
    from comfy_api.latest import io

    out: dict[str, NodeSpec] = {}
    for mod_name in NODE_MODULES:
        mod = importlib.import_module(f"wp_nodes.{mod_name}")
        for obj in vars(mod).values():
            if (
                isinstance(obj, type) and issubclass(obj, io.ComfyNode)
                and obj is not io.ComfyNode and obj.__module__ == mod.__name__
            ):
                spec = _spec(obj)
                out[spec.node_id] = spec
    return out

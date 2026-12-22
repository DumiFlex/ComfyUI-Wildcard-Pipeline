"""WP_FileName — a file name for Save Image, written from the picks.

Wire the output into Save Image's ``filename_prefix`` (or any node that takes
a name). The naming itself is in ``engine/file_name.py``; the template, the
separator and the length live in one widget (``src/widgets/file_name.ts``).

Works without a context too: dates, typed text and whatever is wired into
``text`` (read as ``$text``), cleaned the same way.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from comfy_api.latest import io  # pyright: ignore[reportMissingImports]

from engine.context import strip_engine_internals, with_resolver_tables
from engine.file_name import clock_text, parse_config, render
from engine.sliders import loop_index
from wp_nodes.types import FileNameWidgetInput, PipelineContext


class WPFileName(io.ComfyNode):
    """Writes a safe file name from a template and the picks."""

    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="WP_FileName",
            display_name="WP File Name",
            category="wildcard-pipeline",
            description="Writes a file name or folder path from your picks, for Save Image.",
            inputs=[
                PipelineContext.Input(
                    "context",
                    optional=True,
                    tooltip=(
                        "The context whose $variables the name uses. Leave it "
                        "empty to name files from dates and the text input only."
                    ),
                ),
                io.String.Input(
                    "text",
                    optional=True,
                    force_input=True,
                    tooltip=(
                        "Any text from another node, such as a prompt or a "
                        "model name. Write $text where it should go."
                    ),
                ),
                FileNameWidgetInput.Input(
                    "wp_file_name", socketless=True, default="{}", optional=True,
                ),
            ],
            outputs=[
                io.String.Output(
                    "name",
                    tooltip="Wire this into Save Image's filename_prefix.",
                ),
            ],
        )

    @classmethod
    def fingerprint_inputs(cls, wp_file_name: Any = "{}", **kwargs: Any) -> str:
        """Run again when a date or time in the name has moved on, and only
        then: without one the cached name still holds."""
        return clock_text(parse_config(wp_file_name).template, datetime.now())

    @classmethod
    def execute(cls, wp_file_name="{}", context=None, text=None):
        ctx: dict[str, Any] = {}
        seed = frame = None
        count = 1
        if context is not None:
            internals = context.internals if isinstance(context.internals, dict) else {}
            merged = {**context.context, **internals}
            # A variable marked internal is hidden from the prompt, not from
            # here: naming files is a good reason to have one.
            ctx = with_resolver_tables(strip_engine_internals(merged), merged)
            raw_seed = (context.debug or {}).get("node_seed")
            seed = raw_seed if isinstance(raw_seed, int) else None
            count = int(internals.get("__wp_loop_count__") or 1)
            if "__wp_loop_index__" in internals:
                frame = loop_index(internals)
        if isinstance(text, str):
            ctx["text"] = text
        got = render(
            parse_config(wp_file_name), ctx, datetime.now(),
            seed=seed, frame=frame, count=count,
        )
        return io.NodeOutput(got.name, ui={"wp_file_name": [got.name]})

"""MCP server for AI agents: ``python -m wp_agent mcp`` (stdio).

Needs the ``mcp`` package (``pip install "mcp>=2.3"``); ComfyUI itself never
imports this. Few tools, each doing a whole job, with short enums and errors
that say how to fix the call. No model, sampler or image is ever loaded.
"""

from __future__ import annotations

from typing import Annotated, Any, Literal

from pydantic import Field  # mcp depends on pydantic; tool schemas read these annotations

from wp_agent.tools import Agent, ToolProblem

INSTRUCTIONS = (
    "Tools for ComfyUI Wildcard Pipeline workflows and libraries, no ComfyUI needed. "
    "Start with wp_guide (topic start). Never write workflow JSON or ids by hand: change "
    "workflows with wp_workflow_edit, which re-checks every edit. Loop: inspect → plan "
    "(wp_order_explain) → edit → wp_workflow_check → wp_workflow_run."
)

Topic = Literal[
    "start",
    "chain",
    "order",
    "ids",
    "wildcard",
    "fixed_values",
    "combine",
    "derivation",
    "constraint",
    "payloads",
    "bundles",
    "frames",
    "nodes",
    "testing",
]


def build(agent: Agent) -> Any:
    from mcp.server import MCPServer
    from mcp.server.mcpserver.exceptions import ToolError

    mcp = MCPServer("wildcard-pipeline", instructions=INSTRUCTIONS)

    def call(fn: Any, *args: Any, **kwargs: Any) -> Any:
        try:
            return fn(*args, **kwargs)
        except ToolProblem as exc:
            raise ToolError(str(exc)) from exc

    @mcp.tool()
    def wp_guide(
        topic: Annotated[
            Topic | None, Field(description="A teaching card; start with 'start'.")
        ] = None,
        page: Annotated[
            str | None, Field(description="A built-in docs page id to read in full.")
        ] = None,
        search: Annotated[
            str | None, Field(description="Words to search the built-in docs for.")
        ] = None,
    ) -> dict[str, Any]:
        """How Wildcard Pipeline works: short cards (the chain, order, ids, each module kind,
        bundles, frames), full docs pages, or a docs search."""
        return call(agent.guide, topic, page, search)

    @mcp.tool()
    def wp_library(
        action: Literal["search", "read", "vars"] = "search",
        query: Annotated[str, Field(description="search: words in a name or variable.")] = "",
        kind: Annotated[
            Literal["wildcard", "fixed_values", "combine", "derivation", "constraint", "bundle"]
            | None,
            Field(description="search: only this kind."),
        ] = None,
        id: Annotated[str | None, Field(description="read: the module or bundle id.")] = None,
        var: Annotated[str | None, Field(description="vars: one variable, e.g. hair.")] = None,
        full: Annotated[bool, Field(description="read: include the whole payload.")] = False,
        workflow: Annotated[
            str | None,
            Field(description="read: also look for the id (or _uid) among this workflow's rows."),
        ] = None,
    ) -> dict[str, Any]:
        """The user's library: search modules and bundles, read one (or a workflow row's
        payload with workflow=), or see which modules write and read each $variable."""
        return call(agent.library, action, query, kind, id, var, full, 30, workflow)

    @mcp.tool()
    def wp_workflow_inspect(
        workflow: Annotated[str, Field(description="Path of a workflow .json saved from ComfyUI.")],
        node: Annotated[str | None, Field(description="Only this node (id or title).")] = None,
        full: Annotated[bool, Field(description="Include each row's payload.")] = False,
    ) -> dict[str, Any]:
        """The chain in run order: each WP node, what feeds it, and a Context's rows (kind,
        name, _uid, bundle, $vars written and read)."""
        return call(agent.inspect, workflow, node, full)

    @mcp.tool()
    def wp_workflow_check(
        workflow: Annotated[str, Field(description="Path of a workflow .json saved from ComfyUI.")],
    ) -> dict[str, Any]:
        """Everything wrong with a workflow: structure (ids, bundles, payloads the engine
        refuses) and what the canvas would flag, each with a fix."""
        return call(agent.check, workflow)

    @mcp.tool()
    def wp_workflow_run(
        workflow: Annotated[str, Field(description="Path of a workflow .json saved from ComfyUI.")],
        runs: Annotated[int, Field(ge=1, le=50, description="Queue presses to simulate.")] = 1,
        set: Annotated[
            dict[str, Any] | None,
            Field(description='Input overrides, e.g. {"5.count": 4, "12.seed": 7}.'),
        ] = None,
        model: Annotated[
            dict[str, str] | None,
            Field(description='What WP Model Info would detect, e.g. {"family": "SDXL"}.'),
        ] = None,
        modes: Annotated[
            dict[str, int] | None,
            Field(
                description='Node modes for this run: 0 on, 2 muted, 4 bypassed, e.g. {"12": 0}.'
            ),
        ] = None,
        detail: Literal["concise", "full"] = "concise",
    ) -> dict[str, Any]:
        """Run the workflow's WP nodes headless (no model, no GPU): the prompts each Assembler
        makes per frame, warnings, and any input it needs."""
        return call(agent.run, workflow, runs, set, model, modes, detail)

    @mcp.tool()
    def wp_order_explain(
        workflow: Annotated[str, Field(description="Path of a workflow .json saved from ComfyUI.")],
        node: Annotated[str, Field(description="The WP Context (id or title).")],
        row: Annotated[str, Field(description="The row: its name, _uid, or #N.")],
    ) -> dict[str, Any]:
        """Why a row must sit where it does: who writes what it reads and who reads what it
        writes (earlier/later, up/down the chain), a constraint's source and target, and the
        valid rows."""
        return call(agent.order_explain, workflow, node, row)

    @mcp.tool()
    def wp_workflow_edit(
        workflow: Annotated[str, Field(description="Path of a workflow .json saved from ComfyUI.")],
        ops: Annotated[
            list[dict[str, Any]],
            Field(
                description=(
                    "Operations in order. Each has 'op' and its fields:\n"
                    "add_module {node, id | kind+name+payload, before|after:<row> | "
                    "after_bundle|before_bundle:<bundle> | position:start|end, binding?, "
                    "instance?: {seed_scope: hold, ...}}\n"
                    "add_bundle {node, id, after_bundle|before_bundle|position}\n"
                    "move_module {node, row, before|after|after_bundle|before_bundle|position}\n"
                    "move_bundle {node, bundle, after_bundle|before_bundle|position}\n"
                    "remove_module {node, row}; remove_bundle {node, bundle}\n"
                    "set_enabled {node, row | bundle, enabled}; set_binding {node, row, binding}\n"
                    "set_instance {node, row, fields}: per-use fields on the row, not the "
                    "payload, e.g. {seed_scope: hold} keeps a pick the same on every frame, "
                    "{no_repeat: true} never reuses one across a loop's frames, "
                    "{in_order: true} takes the next option on every queue press "
                    "(null clears a field)\n"
                    "set_widget {node, widget, value}; set_title {node, title} renames a node\n"
                    "add_node {type: WP_Context|WP_ContextInjector|WP_Toggles|WP_Slider|WP_Seeds|"
                    "WP_ModelInfo|WP_PromptAssembler|WP_FileName|WP_Debug|WP_ContextLoop, "
                    "after?:<node>, title?}\n"
                    "wire {from:<node>, to:<node>} (context output → context input).\n"
                    "add_render {assembler?:<node>, checkpoint?, width?, height?, steps?, "
                    "cfg?, prefix?}: the image half (checkpoint, encodes, sampler, decode, "
                    "save) after the Assembler; also wires WP Model Info's model. A "
                    "workflow built from an empty canvas is not finished until it can make "
                    "an image, even when the task only talks about prompts: end with "
                    "add_render.\n"
                    "A row is its name, _uid or #N; a node its id or title."
                )
            ),
        ],
        out: Annotated[
            str | None,
            Field(
                description=(
                    "Where to write; default <name>.edited.json (editing that copy again "
                    "updates it)."
                )
            ),
        ] = None,
        force: Annotated[bool, Field(description="Write even if the edits add problems.")] = False,
        replace: Annotated[
            bool,
            Field(description="Allow out to be the input file. Leave it off: the user's "
                  "own workflow is never written over unless they asked for that."),
        ] = False,
    ) -> dict[str, Any]:
        """Change a workflow safely: the tool makes every id, keeps bundles whole, re-checks,
        and refuses an edit that adds a problem (saying which). Writes a new file."""
        return call(agent.edit, workflow, ops, out, force, replace)

    @mcp.tool()
    def wp_test(
        stack: Annotated[
            list[Any],
            Field(
                description=(
                    'Library ids in run order; a bundle as {"bundle": "<id>"}; a node between '
                    'modules as {"standin": {...}} (same shapes as standins), run where it sits.'
                )
            ),
        ],
        seeds: Annotated[int, Field(ge=1, le=2000)] = 200,
        seed_from: Annotated[int | None, Field(description="First seed (default 0).")] = None,
        standins: Annotated[
            list[dict[str, Any]] | None,
            Field(
                description=(
                    'Nodes upstream of the stack, run for real: {"kind":"loop","count":4}, '
                    '{"kind":"toggles","rows":[{"var":"rain","on":true}]}, '
                    '{"kind":"slider","rows":[{"var":"age","value":30}]}, '
                    '{"kind":"seeds","rows":[{"name":"pose","seed":7}],"use":"pose"}, '
                    '{"kind":"model","family":"sdxl","variant":"illustrious","name":""}, '
                    '{"kind":"values","values":{"subject":"a cat"}}, '
                    '{"kind":"injector","config":<the node widget JSON>,'
                    '"inputs":{"input_0":"a cat"}}. '
                    'A loop goes first.'
                )
            ),
        ] = None,
        pins: Annotated[
            dict[str, str] | None, Field(description='Fixed $vars, e.g. {"subject": "a cat"}.')
        ] = None,
        show: Annotated[list[str] | None, Field(description="Only these variables.")] = None,
    ) -> dict[str, Any]:
        """The Test Runner: run library modules on many seeds and count what each variable
        becomes, to check odds, constraints and rules without a workflow."""
        return call(agent.test, stack, seeds, seed_from, standins, pins, show)

    @mcp.tool()
    def wp_library_write(
        action: Literal["create_module", "update_module", "create_bundle", "update_bundle"],
        name: str = "",
        kind: Literal["wildcard", "fixed_values", "combine", "derivation", "constraint"]
        | None = None,
        payload: Annotated[
            dict[str, Any] | None,
            Field(description="The module payload (wp_guide topic=<kind> shows one)."),
        ] = None,
        id: Annotated[str | None, Field(description="update_*: the id to update.")] = None,
        children: Annotated[
            list[str] | None, Field(description="*_bundle: library ids in order.")
        ] = None,
        description: str = "",
    ) -> dict[str, Any]:
        """Save modules and bundles to the user's library (only when the user allowed writing).
        The engine checks every payload; the library makes the ids."""
        return call(agent.library_write, action, name, kind, payload, id, children, description)

    @mcp.resource("wp://guide/{topic}")
    def guide_card(topic: str) -> str:
        """A teaching card as text."""
        c = agent.guide(topic)
        return f"# {c['title']}\n\n{c['text']}"

    @mcp.prompt()
    def wp_build_pack(goal: str) -> str:
        """Work on a pack or workflow in the right order."""
        return (
            f"Goal: {goal}\n\nWork in this order: wp_guide topic=start; wp_workflow_inspect; "
            "wp_library search/vars; plan positions (wp_order_explain); wp_workflow_edit; "
            "wp_workflow_check until no errors; wp_workflow_run and read the prompts. "
            "Never write JSON or ids by hand."
        )

    return mcp


def main(library: str | None = None, allow_write: bool = False,
         roots: list[str] | None = None) -> None:
    build(Agent(library_path=library, allow_write=allow_write,
                roots=tuple(roots or ()))).run("stdio")

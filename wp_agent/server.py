"""MCP server for AI agents: ``python -m wp_agent mcp`` (stdio).

Needs the ``mcp`` package (``pip install "mcp>=2.3"``); ComfyUI itself never
imports this. Few tools, each doing a whole job, with short enums and errors
that say how to fix the call. No model, sampler or image is ever loaded.
"""

from __future__ import annotations

import re
from typing import Annotated, Any

from pydantic import Field  # mcp depends on pydantic; tool schemas read these annotations

from wp_agent import guide, skill
from wp_agent.library import KINDS
from wp_agent.tools import Agent, ToolProblem

INSTRUCTIONS = (
    "Tools for ComfyUI Wildcard Pipeline workflows and libraries, no ComfyUI needed. "
    "Start with wp_guide (topic start). Never write workflow JSON or ids by hand: change "
    "workflows with wp_workflow_edit, which re-checks every edit. Loop: inspect → plan "
    "(wp_order_explain) → edit → wp_workflow_check → wp_workflow_run."
)

WORKFLOW = "Path of a workflow .json saved from ComfyUI, or a .png it made."


def one_of(description: str, *values: str) -> Any:
    """A text argument with known values: the model sees them as an enum, and a
    wrong one gets the tool's own answer instead of a validation error."""
    return Field(description=description, json_schema_extra={"enum": list(values)})


def words(v: list[str] | str | None) -> list[str] | None:
    return [w for w in re.split(r"[\s,]+", v) if w] if isinstance(v, str) else v


def build(agent: Agent) -> Any:
    from mcp.server import MCPServer
    from mcp.server.mcpserver.exceptions import ToolError
    from mcp_types import ToolAnnotations

    # What a tool may do, for clients that ask before one that changes things.
    # The writing ones keep what was there (a copy, steps to undo, a backup).
    reads = ToolAnnotations(read_only_hint=True, open_world_hint=False)
    writes = ToolAnnotations(read_only_hint=False, destructive_hint=False, open_world_hint=False)

    old_skill = skill.notice()
    mcp = MCPServer("wildcard-pipeline",
                    instructions=f"{INSTRUCTIONS} {old_skill}".rstrip())

    def call(fn: Any, *args: Any, **kwargs: Any) -> Any:
        try:
            return fn(*args, **kwargs)
        except ToolProblem as exc:
            raise ToolError(str(exc)) from exc

    @mcp.tool(annotations=reads)
    def wp_guide(
        topic: Annotated[
            str, one_of("A teaching card; start with 'start'.", *guide.CARDS, "docs")
        ] = "start",
        page: Annotated[
            str | None,
            Field(description="A built-in docs page id. A long page comes with the titles of the "
                  "sections it left out."),
        ] = None,
        section: Annotated[
            str | None, Field(description="With page: one section of it, always whole.")
        ] = None,
        search: Annotated[
            str | None,
            Field(description="Words to search the built-in docs for (with page: only there)."),
        ] = None,
    ) -> dict[str, Any]:
        """How Wildcard Pipeline works: short cards (the chain, order, ids, each module kind,
        bundles, frames, negatives, switches, text syntax, prompt styles per model), the whole
        built-in docs, or a search of them."""
        return call(agent.guide, topic, page, search, section)

    @mcp.tool(annotations=reads)
    def wp_library(
        action: Annotated[
            str, one_of("health lists what is broken or untidy in the library.",
                        "search", "read", "vars", "health")
        ] = "search",
        query: Annotated[
            str, Field(description="search: words in any order, looked for in names, variables, "
                       "tags and everything inside (options, values, templates, rules).")
        ] = "",
        kind: Annotated[
            str | None, one_of("search: only this kind.", *KINDS, "bundle")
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
        payload with workflow=), see which modules write and read each $variable, or check its
        health."""
        return call(agent.library, action, query, kind, id, var, full, 30, workflow)

    @mcp.tool(annotations=reads)
    def wp_workflow_inspect(
        workflow: Annotated[str, Field(description=WORKFLOW)],
        node: Annotated[str | None, Field(description="Only this node (id or title).")] = None,
        full: Annotated[
            bool, Field(description="Include each row's payload (with node=; row= is shorter).")
        ] = False,
        row: Annotated[
            str | None,
            Field(description="One row whole: its name or _uid, or #N with node=."),
        ] = None,
        find: Annotated[
            str | None,
            Field(description="Where this text stands in the nodes, each with its set_part path."),
        ] = None,
    ) -> dict[str, Any]:
        """The chain in run order: each WP node, what feeds it, a Context's rows (kind, name,
        _uid, bundle, $vars written and read) and the rows of Toggles, Slider, Seeds and
        Injector. Or one row's payload (row=), or a text's places (find=)."""
        return call(agent.inspect, workflow, node, full, row, find)

    @mcp.tool(annotations=reads)
    def wp_workflow_check(
        workflow: Annotated[str, Field(description=WORKFLOW)],
        against: Annotated[
            str | None,
            Field(
                description="An earlier version to compare with; <name>.edited.json is compared "
                "with <name>.json by itself."
            ),
        ] = None,
        all: Annotated[
            bool, Field(description="List every problem, also those from before the edit.")
        ] = False,
    ) -> dict[str, Any]:
        """Everything wrong with a workflow: structure (ids, bundles, payloads the engine
        refuses, saved copies that don't match) and what the canvas would flag, each with a fix.
        For an edited copy: what is new, what got fixed, and how much was wrong before."""
        return call(agent.check, workflow, against, all)

    @mcp.tool(annotations=reads)
    def wp_workflow_run(
        workflow: Annotated[str, Field(description=WORKFLOW)],
        runs: Annotated[
            int,
            Field(description="Queue presses to simulate, 1 to 500; 200 or more for odds."),
        ] = 1,
        set: Annotated[
            dict[str, Any] | None,
            Field(
                description='For this run only, the file stays as it is: inputs '
                '({"5.count": 4, "12.seed": 7}) and switches, sliders or seeds by name '
                '({"7.rain": true, "8.age": 30}). Test toggles this way, without making copies.'
            ),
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
        detail: Annotated[
            str, one_of("full: what every node set, per frame, as data.", "concise", "full")
        ] = "concise",
        show: Annotated[
            list[str] | str | None,
            Field(description='Count only these variables, e.g. ["outfit", "mood"].'),
        ] = None,
        against: Annotated[
            str | None,
            Field(
                description='Compare with an earlier version: its path, or "original" for the file '
                "an .edited.json was made from. Runs both on the same seeds and says what changed, "
                "what may be chance, and two prompts that came out different."
            ),
        ] = None,
    ) -> dict[str, Any]:
        """Run the workflow's WP nodes headless (no model, no GPU): the prompts each Assembler
        makes per frame, warnings, any input it needs, slips in the prompts' text (look_at), and
        with runs > 1 how often each variable took each value. To judge a change to the
        odds, pass against= on the edited file."""
        return call(agent.run, workflow, runs, set, model, modes, detail, words(show),
                    against)

    @mcp.tool(annotations=reads)
    def wp_order_explain(
        workflow: Annotated[str, Field(description=WORKFLOW)],
        node: Annotated[str, Field(description="The WP Context (id or title).")],
        row: Annotated[str, Field(description="The row: its name, _uid, or #N.")],
    ) -> dict[str, Any]:
        """Why a row must sit where it does: who writes what it reads and who reads what it
        writes (earlier/later, up/down the chain), a constraint's source and target, and the
        valid rows."""
        return call(agent.order_explain, workflow, node, row)

    @mcp.tool(annotations=writes)
    def wp_workflow_edit(
        workflow: Annotated[str, Field(description=WORKFLOW)],
        ops: Annotated[
            list[dict[str, Any]] | dict[str, Any],
            Field(
                description=(
                    "Operations in order. Each has 'op' and its fields:\n"
                    "repair {node?, picks?: own|all}: puts right what scripts and copied rows "
                    "broke, every node or one: ids that are there twice, bundles that don't "
                    "frame their rows, options without an id, tags missing from the list. Start "
                    "with it on a file with many errors; try it with preview first\n"
                    "add_module {node, id | kind+name+payload, before|after:<row> | "
                    "after_bundle|before_bundle:<bundle> | position:start|end, binding?, "
                    "instance?: {seed_scope: hold, ...}}; a new payload may name a wildcard "
                    "(source_wildcard_id: 'Mood', @{Mood}) instead of its id\n"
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
                    "set_row {node, row, fields}: one row of WP Toggles / Slider / Seeds / "
                    "Context Injector, e.g. {icon: 'cloud'} or {on: true}; add_row {node, "
                    "fields, before|after|position}; move_row {node, row, before|after|position}; "
                    "remove_row {node, row}\n"
                    "set_cell {node, row, source:<tag>, target:<tag>, mode: exclude|only|boost|"
                    "reduce|allow or null, factor?}: one rule cell of a constraint\n"
                    "set_part {node, row, path, value | add | remove:true}: one part of a "
                    "module's payload, e.g. path 'options/red hair/weight' (items by text, name, "
                    "id or #N; wp_workflow_inspect find= gives paths); with widget instead of row: "
                    "a part of a node's JSON widget, e.g. path 'mode'\n"
                    "Prefer these over set_widget {node, widget, value}, which replaces the "
                    "whole value; set_title {node, title} renames a node\n"
                    "use_copy {node, copy: by_name|by_position}: settles a node whose two saved "
                    "copies differ (by_name is what ComfyUI opens)\n"
                    "add_node {type: WP_Context|WP_ContextInjector|WP_Toggles|WP_Slider|WP_Seeds|"
                    "WP_ModelInfo|WP_PromptAssembler|WP_FileName|WP_Debug|WP_ContextLoop, "
                    "after?:<node>, title?}\n"
                    "wire {from:<node>, to:<node>} (context output → context input); unwire "
                    "{from, to, input?} cuts a wire; remove_node {node} takes a node out and "
                    "joins the chain around it; set_mode {node, mode: on|mute|bypass}\n"
                    "make_bundle {node, rows: [<row>, …] or '#2-#5', name}: frames rows that "
                    "sit together\n"
                    "relink {from:<module id or name>, to:<module id or name>, node?}: "
                    "constraints, refs and filters that name one wildcard name another instead\n"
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
        preview: Annotated[
            bool,
            Field(description="Only say what the ops would do and what would be left; writes "
                  "nothing."),
        ] = False,
        force: Annotated[bool, Field(description="Write even if the edits add problems.")] = False,
        replace: Annotated[
            bool,
            Field(description="Write over a file that is there: start over from the original "
                  "although <name>.edited.json holds edits, or write into the input file itself "
                  "(only when the user asked for that)."),
        ] = False,
    ) -> dict[str, Any]:
        """Change a workflow safely: the tool makes every id, keeps bundles whole, re-checks,
        and refuses an edit that adds a problem (saying which; judged once all its ops are
        done). Writes a new file; for more edits pass that one."""
        return call(agent.edit, workflow, ops, out, force, replace, preview)

    @mcp.tool(annotations=writes)
    def wp_workflow_undo(
        workflow: Annotated[str, Field(description="The file the edits went into.")],
        action: Annotated[
            str, one_of("list shows what each kept step did, newest first.",
                        "undo", "redo", "list")
        ] = "undo",
        steps: Annotated[int, Field(description="How many edits to go back or forward.")] = 1,
        force: Annotated[
            bool,
            Field(description="Go back although the file was saved in ComfyUI since; ask first."),
        ] = False,
    ) -> dict[str, Any]:
        """Take back the last wp_workflow_edit calls on a file, one step per call that wrote it,
        or do them again."""
        return call(agent.undo, workflow, action, steps, force)

    @mcp.tool(annotations=reads)
    def wp_test(
        stack: Annotated[
            list[Any],
            Field(
                description=(
                    'Library ids in run order; a bundle as {"bundle": "<id>"}; a node between '
                    'modules as {"standin": {...}} (same shapes as standins), run where it sits. '
                    'Modules that are not saved: {"kind", "name", "payload"} for a new one (others '
                    'on the stack point at it by name, @{Name} or source_wildcard_id: "Name"), '
                    '{"module": "<id>", "edits": [...]} for a changed one (edits as in '
                    'wp_library_write).'
                )
            ),
        ],
        seeds: Annotated[int, Field(description="How many seeds, 1 to 2000.")] = 200,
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
        show: Annotated[
            list[str] | str | None, Field(description="Only these variables.")
        ] = None,
        against: Annotated[
            str | list[Any] | None,
            Field(
                description='Compare on the same seeds: "library" (this stack as it is saved; the '
                "default when something on it is changed) or another stack."
            ),
        ] = None,
        preview: Annotated[
            str | None,
            Field(description="The token of a wp_library_write preview: test with that change."),
        ] = None,
    ) -> dict[str, Any]:
        """The Test Runner: run library modules on many seeds and count what each variable
        becomes, to check odds, constraints and rules without a workflow. New and changed
        modules can be tested before they are saved."""
        return call(agent.test, stack, seeds, seed_from, standins, pins, words(show), 5,
                    against, preview)

    @mcp.tool(annotations=writes)
    def wp_library_write(
        action: Annotated[
            str,
            one_of(
                "edit_module changes parts (edits), update_module sends a whole "
                "payload. Both, and update_bundle, only preview: they answer with what would "
                "change and a token, and save with that token writes it. create_* save at once.",
                "create_module", "edit_module", "update_module", "create_bundle", "update_bundle",
                "save",
            ),
        ],
        name: Annotated[str, Field(description="Left out on a change: the name stays.")] = "",
        kind: Annotated[str | None, one_of("create_module: what it is.", *KINDS)] = None,
        payload: Annotated[
            dict[str, Any] | None,
            Field(description="The module payload (wp_guide topic=<kind> shows one)."),
        ] = None,
        id: Annotated[
            str | None, Field(description="edit_* and update_*: the item to change.")
        ] = None,
        children: Annotated[
            list[str] | None, Field(description="*_bundle: library ids in order.")
        ] = None,
        description: str = "",
        edits: Annotated[
            list[dict[str, Any]] | None,
            Field(
                description='edit_module: {"path": "options/red hair/weight", "value": 2}, '
                '{"path": "options", "add": {"value": "blue hair"}}, {"path": "options/grey '
                'hair", "remove": true}; a constraint cell as {"source": "<tag>", "target": '
                '"<tag>", "mode": exclude|only|boost|reduce|allow or null, "factor"?}. Paths as '
                "in set_part."
            ),
        ] = None,
        token: Annotated[str | None, Field(description="save: the preview's token.")] = None,
    ) -> dict[str, Any]:
        """Save modules and bundles to the user's library (only when the user allowed writing).
        A change is shown first and written by action=save. The engine checks every payload, the
        library makes the ids and is backed up before the first write."""
        return call(agent.library_write, action, name, kind, payload, id, children, description,
                    edits, token)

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

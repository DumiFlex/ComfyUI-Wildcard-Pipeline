"""Teaching cards for agents, plus search over the built-in docs.

Each card is short and says what breaks when it's ignored; ``docs`` names
the built-in docs pages that say more (``wp_guide page=<id>`` reads one).
The example payloads are checked against the engine in the tests, so a card
never teaches a shape the engine refuses.
"""

from __future__ import annotations

import json
import re
from difflib import get_close_matches
from functools import lru_cache
from pathlib import Path
from typing import Any

from engine.ai.guide import FORMATS, NO_NEGATIVE_FAMILIES, PROSE_FAMILIES
from wp_agent import icons

ROOT = Path(__file__).resolve().parent.parent

EXAMPLES: dict[str, dict[str, Any]] = {
    "wildcard": {
        "var_binding": "mood",
        "sub_categories": ["soft", "bold"],
        "options": [
            {"value": "serene", "weight": 2, "sub_categories": ["soft"]},
            {"value": "furious", "weight": 1, "sub_categories": ["bold"]},
            {"value": "", "weight": 1, "sub_categories": [], "is_null": True},
        ],
    },
    "fixed_values": {"values": [{"name": "style", "value": "oil painting"}]},
    "combine": {
        "template": "$mood $subject",
        "output_var": "scene",
        "input_vars": ["mood", "subject"],
    },
    "derivation": {
        "rules": [
            {
                "branches": [
                    {
                        "condition": {"var": "mood", "op": "equals", "value": "furious"},
                        "action": {
                            "target_var": "light",
                            "mode": "replace",
                            "value": "harsh red light",
                        },
                    }
                ],
                "else": {
                    "action": {"target_var": "light", "mode": "replace", "value": "soft daylight"}
                },
            }
        ]
    },
    "constraint": {
        "source_wildcard_id": "src00001",
        "target_wildcard_id": "tgt00001",
        "exceptions": [],
        "matrix": {
            "bold": {"wet": {"mode": "boost", "factor": 3}, "dry": {"mode": "exclude", "factor": 0}}
        },
    },
}


_FILLED = {"wildcard": "option", "fixed_values": "value", "derivation": "rule"}


def _ex(kind: str) -> str:
    note = (
        f" (leave out each {_FILLED[kind]}'s id: the tools make them)" if kind in _FILLED else ""
    )
    return json.dumps(EXAMPLES[kind]) + note


CARDS: dict[str, dict[str, Any]] = {
    "start": {
        "title": "How to work on a Wildcard Pipeline workflow",
        "text": (
            "Never edit workflow JSON or invent ids: use the tools. The loop:\n"
            "1. wp_workflow_inspect: see the chain in run order and every node's rows.\n"
            "2. wp_library search/read/vars: find the modules and who writes each $var.\n"
            "3. Plan where each module goes (wp_order_explain on a row says its valid rows).\n"
            "4. wp_workflow_edit with a list of ops; it re-checks and refuses an edit that adds "
            "a problem, telling you why. Change a part with set_row, set_cell or set_part: "
            "never send a whole widget or payload back for one value, and never script it.\n"
            "5. wp_workflow_check: fix every error; warnings say what will go wrong.\n"
            "6. wp_workflow_run (or wp_test for a stack on its own): read the prompts it makes. "
            "New modules: wp_guide topic=payloads has every kind's payload in one card. "
            "No model is loaded, so this is safe on any machine.\n"
            "Five rules that break workflows: (a) the context chain must stay wired, Loop → … "
            "→ Assembler; (b) a module reads only what is written ABOVE it; (c) a constraint "
            "sits after its source wildcard and before its target; (d) ids and _uids are made "
            "by the tools, never typed; (e) a bundle's rows stay together, sub-bundles one "
            "level deep."
        ),
        "docs": ["introduction", "variable-pipeline"],
    },
    "chain": {
        "title": "The context chain",
        "text": (
            "WP nodes pass one context (all $variables so far) along PIPELINE_CONTEXT wires: "
            "WP Context Loop → WP Seeds / WP Model Info / WP Toggles / WP Slider / WP Context "
            "Injector → WP Context → WP Context → … → WP Prompt Assembler (and WP Debug, "
            "Var → nodes). Each node starts with everything upstream, adds or replaces "
            "variables, and passes it on; the last write of a variable wins. A cut wire means "
            "every node below starts empty. To put a node into the chain use wp_workflow_edit "
            "add_node with after=<node>: it takes over that node's outgoing wires. Muted nodes "
            "stop the chain, bypassed ones pass it through unchanged. A workflow built from an "
            "empty canvas is not finished until it can make an image, even when the task only "
            "talks about prompts: add_render after "
            "the Assembler adds checkpoint → encodes → sampler → decode → save and wires WP "
            "Model Info's model from the checkpoint."
        ),
        "docs": ["context-chaining", "wp-context"],
    },
    "order": {
        "title": "Order matters, and checks look both ways",
        "text": (
            "The RUN is one pass: rows top to bottom inside a WP Context, nodes in chain order. "
            "A module only sees variables written before it, so a combine reading $hair must sit "
            "below the Hair wildcard (or in a later node). A derivation that rewrites $hair must "
            "sit below Hair and above whatever reads the new value.\n"
            "The CHECKS and some engine features look both ways, which is not the same thing:\n"
            "- the canvas flags a $var read before it is written, and names the later row/node "
            "that writes it (variable_set_later, missing_template_variable);\n"
            "- a constraint's source LOOKS AHEAD: right before it rolls it drops options no "
            "option left in a narrowed target (a lock, a pool filter, Match variable) accepts;\n"
            "- Keep across frames carries a value to the NEXT frame ($name.prev reads it).\n"
            "None of these let a module read a value written after it in the same frame. "
            "When unsure, run wp_order_explain on the row: it lists each read's writers and "
            "each write's readers with where they sit, and the valid rows."
        ),
        "docs": ["variable-pipeline", "conflicts-and-warnings", "constraints"],
    },
    "ids": {
        "title": "Ids, _uids and bindings",
        "text": (
            "- A module's id (8 hex) is its LIBRARY id; the same id may appear twice in a node "
            "(two uses of one wildcard).\n"
            "- Every row has a _uid (12 hex), unique in its node: constraints with reach Pick, "
            "locks and the canvas tell rows apart by it. Bundles have their own _uid; children "
            "point at it with bundle_origin, sub-bundles with parent_uid.\n"
            "- A second use of a module needs another variable binding, or the later one "
            "overwrites the first: add_module gives it $name_2 by itself; set_binding renames.\n"
            "The tools make every id. A duplicated _uid or option id is an error the engine "
            "refuses to save or publish. The op repair gives copies their own and keeps the rules "
            "that name them; relink {from, to} points rules and refs at another wildcard."
        ),
        "docs": ["chips-and-references"],
    },
    "wildcard": {
        "title": "Wildcard",
        "text": (
            "Picks one option (weighted) and writes it to $<var_binding>. Options can carry "
            "sub_categories (tags) that constraints and pool filters use, a negative, "
            "is_null (picks nothing) and one fallback. Option text may hold other picks "
            "{a|b}, refs @{id} to other wildcards, and $vars written above. Example payload: "
            + _ex("wildcard")
        ),
        "docs": ["wildcard"],
    },
    "fixed_values": {
        "title": "Fixed values",
        "text": "Writes set values, no roll. Example payload: " + _ex("fixed_values"),
        "docs": ["fixed-values"],
    },
    "combine": {
        "title": "Combine",
        "text": (
            "Fills a template from variables written ABOVE it and writes $<output_var>. "
            "input_vars lists what it reads. Example payload: " + _ex("combine")
        ),
        "docs": ["combine"],
    },
    "derivation": {
        "title": "Derivation (rules)",
        "text": (
            "Rules run in order; each tests variables (equals, contains, matches, exists, AND/OR "
            "groups) and runs the first branch that matches, else its else. Actions replace, "
            "append, prepend, add to the negative, and can Keep across frames. It must sit "
            "below what it tests and above what reads what it writes. A rule needs at least one "
            "branch. Example payload: " + _ex("derivation")
        ),
        "docs": ["derivation"],
    },
    "constraint": {
        "title": "Constraint",
        "text": (
            "Changes the odds of a TARGET wildcard from what a SOURCE wildcard picked, by tags "
            "(matrix: source tag → target tag → {mode: boost/reduce/exclude/allow/only, "
            "factor}; every cell needs a factor, 0 for exclude) or by value "
            "(exceptions). Order: source wildcard first, then the constraint, then the target "
            "(any of them may be in a later chained node). It reaches every use of the target "
            "below it unless target_select narrows it (first / next N / pick). Several "
            "constraints on one target multiply; exclude wins. Without a fallback option an "
            "exclude can leave the target empty (constraint_excludes_all).\n"
            "'only' makes its source tag's row a guest list: when the source picks that tag, "
            "the target may pick nothing that the row doesn't name. Named are all tags with an "
            "only, boost or reduce in the row (exclude names a tag to keep it out); a neutral "
            "or allow cell doesn't count, and neither does a tag group (accepts) the row never "
            "mentions. Example: source tag bold with {wet: only, windy: boost 2} picks wet or "
            "windy, windy twice as often, and dry is shut out without a rule of its own. Take "
            "the one 'only' away and dry can roll again, so never drop or replace an only "
            "without checking what it kept out. Change one cell with wp_workflow_edit "
            "set_cell {node, row, source, target, mode, factor?}; its answer says what the "
            "row lets through now. After any change to the odds compare with the file before: "
            "wp_workflow_run against=\"original\", runs=200, show=[source and target variable]. "
            "In a library constraint the same cell is an edit of wp_library_write edit_module.\n"
            "Example payload "
            "(ids are library wildcard ids): " + _ex("constraint")
        ),
        "docs": ["constraint", "constraints"],
    },
    "payloads": {
        "title": "Payload shapes for every module kind",
        "text": (
            "A new module goes in with wp_workflow_edit add_module {node, kind, name, payload, "
            "before|after|position} (or wp_library_write create_module). Payloads, one per "
            "kind; ids of options, values and rules are made by the tools, so leave them out:\n"
            + "\n".join(f"- {k}: {_ex(k)}" for k in EXAMPLES)
            + "\nTo copy the shape of a module already in a workflow: wp_library read "
            "id=<id or _uid> workflow=<file>."
        ),
        "docs": ["wildcard", "combine"],
    },
    "bundles": {
        "title": "Bundles and sub-bundles",
        "text": (
            "A bundle is a saved group of modules. Inserted (add_bundle), its modules become "
            "ordinary rows in one block, framed by a bundle entry; it adds nothing at run time "
            "and does not scope variables (two copies write the same $vars: rename one with "
            "set_binding). Sub-bundles nest ONE level. Rules: the block stays contiguous (the "
            "tools refuse a split), a sub-bundle never has its parent's _uid or library id, "
            "move/remove the whole bundle with move_bundle/remove_bundle, and a row placed "
            "before/after a bundle row joins that bundle. make_bundle frames rows that sit "
            "together, or wraps bundles in one. Rows copied with their bundle's id broke it: the "
            "op repair gives each copy its own frame."
        ),
        "docs": ["bundles", "pack-structure"],
    },
    "frames": {
        "title": "Loops, frames and seeds",
        "text": (
            "WP Context Loop sends N frames down the chain; each node runs once per frame and "
            "$iteration counts 1..N. A row's seed scope 'hold' keeps its pick the same on every "
            "frame: it lives on the row's instance, never in the payload (add_module "
            "instance={\"seed_scope\": \"hold\"}, or set_instance on a row already there). "
            "no_repeat: true on a wildcard row's instance does the opposite: no frame reuses an "
            "option until every one has been used (a single image rolls as usual). "
            "in_order: true takes the option at the seed's position in the list instead of "
            "rolling: with the seed on increment each queue press (and each frame) takes the next. "
            "WP Seeds names seeds a Context can take ('Seed from: <row>'). Toggles and "
            "Sliders can hold a value per frame. A derivation action with keep: true carries its "
            "value to the next frame; $name.prev reads the previous frame's value. A WP Prompt "
            "Assembler can give a frame its own prompt or negative: its wp_frames widget is JSON "
            "{\"<0-based frame>\": {\"template\"?: text, \"negative\"?: text}} (set_widget), and a "
            "frame's own text wins over a wired template on that frame. \"format\": \"json\" in "
            "the same widget makes the template a JSON prompt (Ideogram 4, FLUX.2): valid JSON "
            "with $variables inside the quotes. Values are escaped; a key or list item whose "
            "variables are all empty is left out. Test frames "
            "headless with wp_workflow_run, or with wp_test and a loop stand-in."
        ),
        "docs": ["seeds-and-loops", "wp-context-loop", "wp-seeds", "iteration-overrides"],
    },
    "nodes": {
        "title": "The WP nodes",
        "text": (
            "Chain: WP Context Loop (frames), WP Seeds (named seeds), WP Model Info "
            "($model_family/_variant/_name), WP Toggles (switches → $vars, can mute/bypass "
            "nodes), WP Slider / 2D / 3D (numbers → $vars, $name.num), WP Context Injector "
            "(text sockets → $vars), WP Context (the modules). Readers: WP Prompt Assembler "
            "(template → prompt + negative), WP File Name (a safe file name from $vars, for Save "
            "Image's filename_prefix), WP Debug, WP Var → Int/Float/Bool/Choice. Others: "
            "WP Prompt Cleaner, WP Image Filter, WP Label & Grid, WP Note, WP Bookmark. "
            "Change one row with set_row {node, row, fields} and add one with add_row: WP Toggles "
            "rows take name, var, on, value, negative, visible, needs, icon, icon_color, tint "
            "…; WP Slider rows name, var, value, min, max, step, mode …; WP Seeds rows name, "
            "mode, value …; Injector rows binding, template, enabled …. A wrong field name "
            "gets the full list back. Whole values, for a new node, go through set_widget: "
            "WP Toggles wp_toggles = {\"mode\": \"any\"|\"one\", "
            "\"rows\": [{\"name\": \"Rain\", \"var\": \"rain\", \"on\": false}]} (each row "
            "writes \"true\"/\"false\" to $rain, internal unless \"visible\": true; ids "
            "are added for you); WP Slider "
            "wp_sliders; WP File Name wp_file_name = {\"template\": \"$subject/%date%_$style\"} "
            "(a / makes a folder; %date% %time% %seed% %frame%); WP Context Injector wp_rows; "
            "a WP Context's modules change only through add_module / move_module / remove_module, "
            "never set_widget. wp_workflow_inspect with node= lists a node's widget names."
        ),
        "docs": [
            "wp-context",
            "wp-prompt-assembler",
            "wp-toggles",
            "wp-slider",
            "wp-context-injector",
        ],
    },
    "icons": {
        "title": "Icons for rows and groups",
        "text": icons.card_text(),
        "docs": ["wp-toggles"],
    },
    "testing": {
        "title": "Testing without ComfyUI",
        "text": (
            "wp_workflow_run runs every WP node of a saved workflow with no model, sampler or "
            "image (no GPU, no out-of-memory): prompts per frame, warnings, and 'needs' for any "
            "input it couldn't make (pass it with set/model). set also flips switches and moves "
            "sliders for that run only, by row name: set={\"7.rain\": true, \"8.age\": 30}. "
            "Never make copies of a workflow to try other toggles. show=[variables] keeps the "
            "counts short. wp_test runs a stack of library "
            "modules on many seeds, with stand-ins for other nodes (loop, toggles, slider, "
            "seeds, model, values, injector): upstream in standins, or between modules as a "
            "{standin} stack item that runs where it sits. It counts every value: use it to "
            "check odds, constraints and what a later module overwrites. Modules needn't be "
            "saved: a new one goes on the stack as {kind, name, payload} (others name it, @{Name} "
            "or source_wildcard_id: \"Name\"), a changed one as {module: <id>, edits: [...]}, and "
            "a wp_library_write preview as preview=<token>; changed ones are compared with the "
            "saved version by themselves. A test says something about a change only next to "
            "the same test on the version before: against= does both on the same seeds and lists "
            "what changed. What it lists under may_be_chance is no finding: more runs would "
            "tell (200 or more for odds)."
        ),
        "docs": ["test-runner"],
    },
    "negatives": {
        "title": "Negatives",
        "text": (
            "A negative belongs to the $variable it came with. Wildcard options, fixed values, "
            "combines and Injector rows can carry one (field negative beside value), and an "
            "Assembler's negative output only gets those of variables ITS template prints. So put "
            "\"photo, 3d render\" on the oil painting option, not in every template.\n"
            "- The Assembler's negative template holds the fixed part, and $negatives marks where "
            "the collected words go: \"lowres, bad anatomy, $negatives\". Without $negatives they "
            "are left out.\n"
            "- Writing a variable again drops its old negative; append and prepend keep it. A "
            "hidden variable brings none.\n"
            "- A derivation action with mode negative adds to a variable's negative, "
            "negative_replace swaps it; neither changes its text. extra_actions changes text and "
            "negative in one branch.\n"
            "- $name.neg reads a variable's negative. It doesn't count as printing $name. A "
            "$variable typed in the negative template adds its text, not its negative.\n"
            "- Negatives never move a pick: adding one leaves every seed's prompt as it was.\n"
            "- Some models ignore the negative prompt (topic=models)."
        ),
        "docs": ["negatives"],
    },
    "switches": {
        "title": "WP Toggles: switches, groups, and nodes they turn off",
        "text": (
            "Each row writes \"true\" or \"false\" to its $var, for rules to test (condition "
            "{var: rain, op: equals, value: \"true\"}). With a value, $rain holds that text while "
            "on and nothing while off, and $rain.bool still says true or false; off_value is what "
            "it writes while off. The var is hidden from the prompt unless visible: true.\n"
            "- needs: <another row's var> counts as off while that one is off.\n"
            "- Mode \"one\" (Pick one) lets one row be on: the picked row's value, or its name, "
            "goes to group_var; pick_required keeps one always on.\n"
            "- upstream: true lets a variable from above with a yes/no word set the switch.\n"
            "- frames {\"2\": false} sets one frame of a Loop (from 0).\n"
            "- A row can mute or bypass other nodes (control) or lock rows of a WP Context (lock). "
            "That happens on the canvas when someone flips it: the file only keeps the modes. So "
            "switching such a row here doesn't turn its nodes off: also send set_mode for them, "
            "and tell the user which. A test run doesn't either: pass modes={\"12\": 2}.\n"
            "Flip one with set_row {node, row, fields: {on: true}}; for a test only, "
            "wp_workflow_run set={\"Switches.rain\": true}."
        ),
        "docs": ["wp-toggles", "wp-node-group"],
    },
    "syntax": {
        "title": "What text can hold, and where",
        "text": (
            "- $name: the value. $name.0 one of several picks, $name.GROUP the tag an accepts "
            "group rolled, $name.neg its negative, $name.bool a toggle's switch, $name.num a "
            "slider's number, $name.prev the value on the previous Loop frame (empty on the "
            "first).\n- @{id#Name:warm or cool!null}: a fresh pick from another wildcard, with an "
            "optional tag filter and no empty pick. Write @{Name}: the tools fill in the id.\n"
            "- {a|b|c} picks one; {3::a|b} weighs; {2$$a|b|c} two different ones, {2$$ and "
            "$$a|b|c} joined with \" and \", {1-3$$a|b|c} one to three.\n"
            "- {= $w.num * 1.5} works a sum out: + - * / % ^, round, floor, ceil, min, max, clamp, "
            "comparisons, a ? b : c.\n"
            "- $$ and @@ print a plain $ and @. (word:1.2) is for the image model and passes "
            "through.\n"
            "Where: wildcard option: @{} and {a|b}, NO $vars. Fixed value: {a|b} only. Combine and "
            "a derivation's then value: all of it. A derivation's if value and filters: plain "
            "text. Assembler template: $vars and {= }, but no @{} (prints nothing) and no {a|b} "
            "(prints as typed). So \"a $color dress\" is a combine, not an option."
        ),
        "docs": ["variable-pipeline", "chips-and-references"],
    },
    "models": {
        "title": "How each image or video model wants its prompt",
        "text": (
            "Write for the model the workflow loads; WP Model Info puts it in $model_family, "
            "$model_variant and $model_name, so one derivation can hold the quality words per "
            "model. Ask when you can't tell.\n"
            + "\n".join(f"- {v}" for v in FORMATS.values())
            + "\nWrite sentences, without tags or (word:1.2) weights: "
            + ", ".join(sorted(PROSE_FAMILIES)) + ". Ignore the negative prompt: "
            + ", ".join(sorted(NO_NEGATIVE_FAMILIES)) + "."
        ),
        "docs": ["prompt-writing", "wp-model-info"],
    },
}

#: Other words agents look a card up by.
ALSO = {
    "toggle": "switches", "toggles": "switches", "negative": "negatives", "variables": "syntax",
    "text": "syntax", "math": "syntax", "picks": "syntax", "model": "models", "prompts": "models",
    "loop": "frames", "loops": "frames", "seeds": "frames", "rules": "derivation",
    "fixed": "fixed_values", "test": "testing", "uids": "ids", "sliders": "nodes",
    "assembler": "nodes", "pages": "docs",
}


@lru_cache(maxsize=1)
def _docs() -> dict[str, dict[str, Any]]:
    path = ROOT / "engine" / "ai" / "docs_index.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return {p["id"]: p for p in data.get("pages") or [] if isinstance(p, dict) and p.get("id")}


#: A page is sent whole up to here; of a longer one, the sections that fit.
PAGE_CHARS = 12_000
#: The page about the assistant inside the manager: an agent doesn't have
#: those tools.
_NOT_OURS = frozenset({"assistant-tools"})


def card(topic: str) -> dict[str, Any]:
    key = re.sub(r"[\s-]+", "_", topic.strip().lower())
    key = next((k for k in (key, key.removesuffix("s"), f"{key}s") if k in CARDS or k == "docs"),
               ALSO.get(key, ""))
    if key == "docs":
        return {"topic": "docs", "title": "The built-in docs", "text": (
            "Every page; read one with page=<id>, or search them with search=<words>.\n"
            + "\n".join(f"- {i}: {p.get('title')}" for i, p in _docs().items()))}
    if not key:
        near = get_close_matches(topic.strip().lower(), [*CARDS, *ALSO], n=1, cutoff=0.6)
        meant = f" Did you mean {ALSO.get(near[0], near[0])!r}?" if near else ""
        raise ValueError(f"No card {topic!r}.{meant} Topics: {', '.join([*CARDS, 'docs'])}. For "
                         "anything else use search=<words>.")
    return {"topic": key, **CARDS[key]}


def _section_text(s: dict[str, Any]) -> str:
    return f"## {s.get('title')}\n{s.get('text', '')}"


def page(page_id: str, section: str | None = None) -> dict[str, Any]:
    """A docs page: whole, or the first sections that fit and the names of
    the others; or one section, always whole."""
    page_id, _, inner = page_id.partition("#")
    section = (section or inner).strip()
    page_id = page_id.strip().lower()
    p = _docs().get(page_id)
    if p is None and page_id in CARDS:
        return card(page_id)
    if p is None:
        raise ValueError(
            f"No docs page {page_id!r}. Search the docs with wp_guide search=<words>, or see "
            "every page with topic=docs."
        )
    sections = [s for s in p.get("sections") or [] if isinstance(s, dict)]
    out: dict[str, Any] = {"page": page_id, "title": p.get("title")}
    if section:
        low = section.lower()
        hit = next((s for test in (str.__eq__, str.startswith, str.__contains__)
                    for s in sections if test(str(s.get("title")).lower(), low)), None)
        if hit is None:
            raise ValueError(f"Page {page_id!r} has no section {section!r}. It has: "
                             f"{'; '.join(str(s.get('title')) for s in sections)}.")
        return {**out, "section": hit.get("title"), "text": _section_text(hit)}
    text, size, left = [], 0, []
    for s in sections:
        t = _section_text(s)
        if text and size + len(t) > PAGE_CHARS:
            left.append(str(s.get("title")))
            continue
        text.append(t)
        size += len(t)
    out["text"] = "\n\n".join(text)
    if left:
        out["not_shown"] = left
        out["next"] = (f"The page is long: read a section of not_shown with page={page_id!r} and "
                       "section=<its title>.")
    return out


def _place(text: str, words: list[str], size: int = 300) -> str:
    """The stretch of ``text`` where most of the words stand together."""
    low = text.lower()
    starts = sorted({m.start() for w in words for m in re.finditer(re.escape(w), low)})
    best = max(starts, default=0, key=lambda i: (
        sum(w in low[i:i + size - 60] for w in words), -i))
    a = max(0, best - 60)
    if a:
        a = text.find(" ", a) + 1
    cut = re.sub(r"\s+", " ", text[a:a + size]).strip()
    return ("…" if a else "") + cut + ("…" if a + size < len(text) else "")


def search(query: str, page_id: str | None = None, limit: int = 6) -> dict[str, Any]:
    """The sections that say most about the words, rare words counting more."""
    from engine.ai import docs

    hits = [(p["id"], s) for _score, _share, p, s in docs._scored(query)
            if p["id"] not in _NOT_OURS and page_id in (None, p["id"])]
    words = list(dict.fromkeys(docs._stem(w) for w in docs._raw_terms(query)))
    results = [{"page": pid, "section": str(s.get("title")),
                "snippet": _place(str(s.get("text") or ""), words)} for pid, s in hits[:limit]]
    out: dict[str, Any] = {"results": results}
    cards = [t for t in CARDS if t.removesuffix("s") in words]
    if cards:
        out["cards"] = cards
    out["next"] = ("Read one whole with page= and section= as given." if results else
                   "Nothing found. Try other words, or topic=docs for the list of pages.")
    return out

"""Check a saved workflow without ComfyUI: structure + the canvas checks.

Two layers, one list of findings:

- **Structure** (here, Python): what breaks a workflow before any rule runs.
  A Context body that isn't JSON, two rows sharing a `_uid`, a module whose
  `bundle_origin` names no bundle, a bundle range that doesn't hold its own
  children, a payload the engine refuses, an Assembler nothing feeds.
- **Canvas** (`checks.mjs`, the extension's own TypeScript scans built for
  Node): every conflict the Context, Injector and Assembler nodes would flag
  on the canvas (missing variables, constraints that reach nothing, dead
  ends, held picks rewritten, ...). Needs `node` on PATH; without it the
  structure checks still run and the report says the canvas ones didn't.

Every finding carries a `fix`: one sentence on what to change.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import sqlite3
import subprocess
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from engine import assembler_frames, json_prompt
from wp_agent.copies import differences, named_values
from wp_agent.icons import suggest, unknown_icons
from wp_agent.nodes import node_specs
from wp_agent.workflow import BYPASS, MUTE, Graph, Node

CHECKS_JS = Path(__file__).with_name("checks.mjs")
HEX8 = re.compile(r"^[0-9a-f]{8}$")
#: How a fix starts when `repair` does it.
REPAIR = 'wp_workflow_edit [{"op": "repair"}] '
WP_OUTPUT_TYPE = "PIPELINE_CONTEXT"

#: Short fixes for the canvas conflict types (the label says what's wrong).
CANVAS_FIX: dict[str, str] = {
    "shadows_upstream": "Fine if meant: this row overwrites a variable an earlier node set.",
    "duplicate_variable": (
        "Two rows of this node write the same variable; the later one wins. Rename or drop one."
    ),
    "missing_template_variable": (
        "Nothing upstream sets this variable, so it prints empty. Add a row that sets it to a "
        "Context before this node, or fix the name."
    ),
    "unknown_tag_axis": (
        "No wildcard in this node declares that tag group (accepts). Fix the axis name or add "
        "the group to the wildcard."
    ),
    "variable_set_later": (
        "The filter/match reads a variable a LATER row of this node sets. Move the row that "
        "sets it above this one."
    ),
    "keep_set_later": (
        "A later node keeps this variable across frames; each node runs every frame before the "
        "next node, so this read never sees it. Move the keep up or the read down."
    ),
    "in_order_random_seed": (
        "A row rolls in order but the seed counting its place is random after each run. Set "
        "that seed's control_after_generate to increment."
    ),
    "held_rewritten": (
        "A derivation rewrites a held row's variable in the same node, so the change sticks to "
        "every frame. Write a *_seen copy instead."
    ),
    "constraint_source_missing": (
        "The constraint's source wildcard isn't in this workflow or the library. Point it at a "
        "wildcard that exists."
    ),
    "constraint_target_missing": (
        "The constraint's target wildcard isn't in this workflow or the library. Point it at a "
        "wildcard that exists."
    ),
    "constraint_orphan_source": (
        "The source wildcard must roll BEFORE the constraint: put it in this node above the "
        "constraint or in an earlier Context."
    ),
    "constraint_orphan_target": (
        "The constraint reaches no target: the target wildcard must roll AFTER it (later in "
        "this node or a later Context), and the reach selector must cover it."
    ),
    "constraint_excludes_all": (
        "For some source picks every target option is excluded and there is no fallback. Allow "
        "one option, or flag a fallback option on the target."
    ),
    "injector_binding_missing": "Give the Injector row a $variable name to bind.",
    "wildcard_broken_nested_ref": (
        "An @{id} inside an option points at no wildcard in the workflow or library. Fix the "
        "id."
    ),
    "derivation_broken_nested_ref": (
        "An @{id} in a derivation value points at no wildcard. Fix the id."
    ),
    "constraint_broken_exception_ref": (
        "An @{id} in a constraint exception points at no wildcard. Fix the id."
    ),
}


@dataclass
class Finding:
    severity: str  # "error" | "warning" | "info"
    node: str
    node_label: str
    check: str
    message: str
    fix: str
    row: str = ""
    source: str = "structure"  # or "canvas"

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class CheckResult:
    findings: list[Finding]
    canvas_ran: bool
    canvas_note: str = ""

    @property
    def errors(self) -> list[Finding]:
        return [f for f in self.findings if f.severity == "error"]

    def as_dict(self) -> dict[str, Any]:
        return {
            "findings": [f.as_dict() for f in self.findings],
            "canvas_ran": self.canvas_ran,
            "canvas_note": self.canvas_note,
        }


def keyed(findings: list[Finding]) -> dict[tuple[str, ...], Finding]:
    """Findings by what they are about, to tell the same problem in two
    versions of a file from a new one: check, node, row and the $variables
    named, with a count for repeats. The wording isn't part of it, since row
    numbers and lists in a message move when something else changes."""
    out: dict[tuple[str, ...], Finding] = {}
    for f in findings:
        names = " ".join(sorted(set(re.findall(r"\$[A-Za-z_]\w*", f.message))))
        n = 1
        while (f.check, f.node, f.row, names, str(n)) in out:
            n += 1
        out[(f.check, f.node, f.row, names, str(n))] = f
    return out


def grouped(findings: list[Finding], most: int = 10) -> list[dict[str, Any]]:
    """Findings with one entry per check and fix, each listing its places, so
    a fix that goes for thirty rows is written once."""
    groups: dict[tuple[str, str, str], list[Finding]] = {}
    for f in findings:
        groups.setdefault((f.severity, f.check, re.sub(r"\d+", "N", f.fix)), []).append(f)
    out = []
    for (severity, check, _), found in groups.items():
        places = [{"node": f.node_label, **({"row": f.row} if f.row else {}),
                   "message": f.message} for f in found[:most]]
        out.append({"severity": severity, "check": check, "count": len(found),
                    "fix": found[0].fix, "places": places,
                    **({"more": f"{len(found) - most} more (all=true lists them)"}
                       if len(found) > most else {})})
    return out


# ── widget values ─────────────────────────────────────────────────────────


def widget_values(node: Node) -> dict[str, Any]:
    """A node's widget values by name, as the canvas opens them (WP nodes
    only; others ``{}``)."""
    spec = node_specs().get(node.type)
    values = named_values(node.widgets_values, node.widgets_named, spec.widgets if spec else ())
    values.update(node.properties.get("__promoted__") or {})
    return values


def context_body(node: Node) -> tuple[dict[str, Any] | None, str]:
    """The parsed `wp_modules` of a Context, or ``(None, why)``."""
    raw = widget_values(node).get("wp_modules")
    if raw is None or raw == "":
        return {"version": 1, "modules": []}, ""
    if isinstance(raw, dict):
        return raw, ""
    try:
        data = json.loads(raw)
    except (TypeError, ValueError) as exc:
        return None, f"not JSON ({exc})"
    if not isinstance(data, dict) or not isinstance(data.get("modules"), list):
        return None, "expected an object with a 'modules' list"
    return data, ""


# ── structure checks ──────────────────────────────────────────────────────


def _handlers() -> dict[str, Any]:
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.modules.dispatcher import get_handler

    kinds = ("wildcard", "fixed_values", "combine", "derivation", "constraint")
    return {t: get_handler(t) for t in kinds}


def _check_context(node: Node, out: list[Finding]) -> None:
    def add(sev: str, check: str, msg: str, fix: str, row: str = "") -> None:
        out.append(Finding(sev, node.id, node.label, check, msg, fix, row))

    body, why = context_body(node)
    if body is None:
        add("error", "body_unreadable", f"The node's modules (wp_modules) can't be read: {why}.",
            "Rebuild the node's modules with the edit tools instead of writing the JSON by hand.")
        return
    modules = [m for m in body["modules"] if isinstance(m, dict)]
    if len(modules) != len(body["modules"]):
        add("error", "row_not_object", "A module entry isn't an object.", "Remove it.")
    handlers = _handlers()
    uids: dict[str, int] = {}
    for i, m in enumerate(modules):
        uid = m.get("_uid")
        name = (m.get("meta") or {}).get("name") if isinstance(m.get("meta"), dict) else None
        where = f"row {i + 1}" + (f" ({name})" if name else "")
        if isinstance(uid, str) and uid:
            if uid in uids:
                add("error", "duplicate_uid",
                    f"{where} has the same _uid {uid!r} as row {uids[uid] + 1}: constraints, locks "
                    "and the canvas tell rows apart by _uid.",
                    REPAIR + "gives the copy its own.", uid)
            else:
                uids[uid] = i
        mid = m.get("id")
        if not isinstance(mid, str) or not HEX8.match(mid):
            add("error", "bad_module_id", f"{where} has id {mid!r}, not an 8-hex module id.",
                REPAIR + "makes one and keeps the links.", str(uid or ""))
        kind = m.get("type")
        handler = handlers.get(kind) if isinstance(kind, str) else None
        if handler is None:
            add("error", "unknown_kind", f"{where} has type {kind!r}.",
                "Use wildcard, fixed_values, combine, derivation or constraint.", str(uid or ""))
            continue
        payload = m.get("payload")
        if not isinstance(payload, dict):
            add("error", "no_payload", f"{where} has no payload object.",
                "Insert the module from the library (it carries its payload).", str(uid or ""))
            continue
        try:
            handler.validate_payload(payload)
        except (ValueError, TypeError, KeyError) as exc:
            add("error", "bad_payload",
                f"{where}: its payload fails the engine check ({exc}); saving, importing "
                "or publishing it will fail",
                "wp_workflow_edit repair lists unlisted tags, empties the empty pick and renews "
                "copied option ids; anything else: set_part {node, row, path, value} on the part "
                "the message names.",
                str(uid or ""))
    _check_bundles(body, modules, add)


def _check_bundles(body: dict[str, Any], modules: list[dict[str, Any]], add: Any) -> None:
    raw = body.get("bundles") or []
    bundles = [b for b in raw if isinstance(b, dict)] if isinstance(raw, list) else []
    by_uid: dict[str, dict[str, Any]] = {}
    n = len(modules)
    for b in bundles:
        uid = b.get("_uid")
        label = f"bundle {b.get('name') or uid!r}"
        if not isinstance(uid, str) or not uid:
            add("error", "bundle_no_uid", f"{label} has no _uid.",
                REPAIR + "gives it one.")
            continue
        if uid in by_uid:
            add("error", "duplicate_bundle_uid",
                f"Two bundles share _uid {uid!r}: their children can't tell which frame "
                "they belong to "
                "(a nested bundle with its parent's _uid draws no modules).",
                REPAIR + "gives each its own rows and id.", uid)
            continue
        by_uid[uid] = b
        s, e = b.get("start_idx"), b.get("end_idx")
        if not (isinstance(s, int) and isinstance(e, int) and 0 <= s <= e < n):
            add("error", "bundle_range",
                f"{label} covers rows {s}..{e}, outside the node's {n} rows.",
                REPAIR + "frames its own rows again.", uid)
            continue
        for i in range(s, e + 1):
            origin = modules[i].get("bundle_origin")
            if origin not in (uid, None) and origin not in {
                c.get("_uid") for c in bundles if c.get("parent_uid") == uid
            }:
                add("error", "bundle_child_outside",
                    f"Row {i + 1} sits inside {label} but belongs to bundle {origin!r}.",
                    REPAIR + "puts the frames round their own rows.",
                    str(modules[i].get("_uid") or ""))
    for b in bundles:
        uid, parent = b.get("_uid"), b.get("parent_uid")
        if parent in (None, ""):
            continue
        p = by_uid.get(parent) if isinstance(parent, str) else None
        if p is None:
            add("error", "bundle_parent_missing",
                f"Bundle {b.get('name')!r} names parent {parent!r}, which isn't here.",
                REPAIR + "puts it where it stands.", str(uid or ""))
            continue
        if p.get("parent_uid"):
            add("error", "bundle_too_deep", f"Bundle {b.get('name')!r} is nested two levels deep.",
                REPAIR + "moves it up one level (bundles nest one level only).", str(uid or ""))
        bs, be = b.get("start_idx"), b.get("end_idx")
        ps, pe = p.get("start_idx"), p.get("end_idx")
        if (isinstance(bs, int) and isinstance(be, int) and isinstance(ps, int)
                and isinstance(pe, int) and not (ps <= bs and be <= pe)):
            add("error", "bundle_outside_parent",
                f"Bundle {b.get('name')!r} isn't inside its parent's rows.",
                REPAIR + "frames the rows again.", str(uid or ""))
        if b.get("library_id") and b.get("library_id") == p.get("library_id"):
            add("warning", "bundle_same_as_parent",
                f"Bundle {b.get('name')!r} is the same library bundle as its parent.",
                REPAIR + "dissolves the inner one (a bundle can't contain itself).", str(uid or ""))
    for i, m in enumerate(modules):
        origin = m.get("bundle_origin")
        if isinstance(origin, str) and origin and origin not in by_uid:
            add("error", "bundle_origin_dangling",
                f"Row {i + 1} says it belongs to bundle {origin!r}, which isn't in this node.",
                REPAIR + "makes it an ordinary row, or part of the bundle around it.",
                str(m.get("_uid") or ""))


#: Nodes that only pass the context on; anything else reads it.
CHAIN_NODES = {
    "WP_Context", "WP_ContextLoop", "WP_ContextInjector", "WP_ModelInfo", "WP_Toggles",
    "WP_Slider", "WP_Slider2D", "WP_Slider3D", "WP_Seeds", "Reroute",
}


def _reaches_output(graph: Graph, start: str) -> bool:
    """Does `start`'s context reach something that reads it (an Assembler,
    a Var to … node, Debug), not only more chain nodes?"""
    seen: set[str] = set()
    stack = [start]
    while stack:
        nid = stack.pop()
        if nid in seen:
            continue
        seen.add(nid)
        for lk in graph.links_out(nid):
            tgt = graph.nodes.get(lk.target)
            if tgt is None or tgt.mode == MUTE:
                continue
            if tgt.type not in CHAIN_NODES:
                return True
            stack.append(tgt.id)
    return False


# Two $variables with nothing between them ("$tail$weather"): both print, but
# their words run together ("soft lightrain"). An agent asked to end a prompt
# with the weather wrote exactly that and reported success (agent run 17/12).
_GLUED = re.compile(
    r"(\$[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+){0,2})(\$[A-Za-z_][A-Za-z0-9_]*)"
)


def glued_vars(text: str) -> list[str]:
    """Pairs of $variables written with nothing between them, as "$a$b"."""
    return [m.group(1) + m.group(2) for m in _GLUED.finditer(text or "")]


def _check_glued(node: Node, out: list[Finding]) -> None:
    values = widget_values(node)
    for widget in ("template", "negative_template"):
        pairs = glued_vars(str(values.get(widget) or ""))
        if pairs:
            out.append(Finding(
                "warning", node.id, node.label, "glued_variables",
                f"The {widget.replace('_', ' ')} writes {', '.join(pairs)} with nothing "
                "between them, so their words run together in the prompt.",
                "Put a separator between them, such as \", \" ($a, $b).",
            ))


def _check_json(node: Node, out: list[Finding]) -> None:
    """Format: JSON with a template (Base's or a frame's own) that isn't JSON."""
    values = widget_values(node)
    raw = values.get("wp_frames")
    if not assembler_frames.is_json(raw):
        return
    idx = node.input_index("template")
    wired = idx is not None and node.inputs[idx].get("link") is not None
    texts = [] if wired else [("The template", str(values.get("template") or ""))]
    texts += [(f"Frame {k + 1}'s own template", own["template"])
              for k, own in sorted(assembler_frames.parse(raw).items()) if "template" in own]
    for name, text in texts:
        if not text.strip():
            continue
        try:
            json_prompt.parse(text)
        except json_prompt.JsonPromptError as err:
            out.append(Finding(
                "error", node.id, node.label, "json_template",
                f"{name} is set to Format JSON but isn't valid JSON (line {err.line}: "
                f"{err.message}), so the run stops there.",
                "Fix that line, or take \"format\" out of wp_frames for a text prompt.",
            ))


def _check_copies(node: Node, out: list[Finding]) -> None:
    """ComfyUI saves every value twice; a file something else edited can hold
    two different versions of one node."""
    spec = node_specs().get(node.type)
    if spec is None:
        return
    for widget, diff in differences(node.widgets_values, node.widgets_named,
                                    spec.widgets).items():
        out.append(Finding(
            "error", node.id, node.label, "copies_differ",
            f"Its {widget} is saved twice and the two copies don't match: {'; '.join(diff)}. "
            "ComfyUI opens the by-name copy (before frontend 1.61.1, the by-position one).",
            "Find out which copy is right (ask the user if it isn't clear), then "
            "wp_workflow_edit use_copy {node, copy: by_name | by_position}."
            if ":" not in node.id else
            "The node is inside a subgraph: open the workflow in ComfyUI, put right what it "
            "shows and save it there.",
        ))


def _check_icons(node: Node, out: list[Finding]) -> None:
    for row, icon in unknown_icons(node.type, widget_values(node)):
        out.append(Finding(
            "warning", node.id, node.label, "unknown_icon",
            f"{row} has icon {icon!r}, which isn't in the icon set, so it draws blank.",
            f"Use a real name{suggest(icon)} (wp_guide topic=icons lists them): "
            "wp_workflow_edit set_row {node, row, fields: {icon}}.",
            row,
        ))


def structure_findings(graph: Graph) -> list[Finding]:
    out: list[Finding] = []
    for node in graph.nodes.values():
        _check_copies(node, out)
        _check_icons(node, out)
        if node.type == "WP_Context":
            _check_context(node, out)
            if node.mode not in (MUTE, BYPASS) and not _reaches_output(graph, node.id):
                out.append(Finding(
                    "warning", node.id, node.label, "no_assembler",
                    "Nothing reads what this Context sets: its context output reaches no "
                    "Assembler, File Name or Var to … node.",
                    "Wire its context output on through the chain to an Assembler.",
                ))
        elif node.type == "WP_PromptAssembler" and node.mode != MUTE:
            _check_glued(node, out)
            _check_json(node, out)
            idx = node.input_index("context")
            if idx is None or graph.link_into(node.id, idx) is None:
                out.append(Finding(
                    "error", node.id, node.label, "assembler_unwired",
                    "The Assembler's context input isn't wired, so every $variable prints empty.",
                    "Wire the last Context's context output into it.",
                ))
    return out


def render_findings(graph: Graph) -> list[Finding]:
    """Warnings on what ComfyUI needs to make an image from the prompts: the
    image half after the Assembler, and Model Info's model wired. Kept out of
    ``structure_findings`` (a prompt-only workflow is still well formed)."""
    out: list[Finding] = []
    for node in graph.nodes.values():
        if node.type == "WP_ModelInfo" and node.mode != MUTE:
            idx = node.input_index("model")
            fam = node.input_index("family")
            fed = fam is not None and graph.link_into(node.id, fam) is not None
            if idx is not None and graph.link_into(node.id, idx) is None and not fed:
                out.append(Finding(
                    "warning", node.id, node.label, "model_unwired",
                    "WP Model Info's model input isn't wired: in ComfyUI it reads no model, "
                    "so $model_family stays empty (test runs only pretend one).",
                    "Wire the checkpoint's MODEL into it (wp_workflow_edit add_render "
                    "does this when it adds the image half).",
                ))
    asms = [n for n in graph.nodes.values()
            if n.type == "WP_PromptAssembler" and n.mode != MUTE]
    if asms and not any(graph.links_out(n.id) for n in asms):
        a = asms[-1]
        out.append(Finding(
            "warning", a.id, a.label, "no_image",
            "Nothing takes the Assembler's prompt: this workflow prints prompts but makes no "
            "image in ComfyUI.",
            "wp_workflow_edit add_render adds checkpoint → encodes → sampler → decode → save.",
        ))
    return out


# ── canvas checks (Node) ──────────────────────────────────────────────────


def plain_graph(graph: Graph) -> tuple[dict[str, Any], dict[int, str]]:
    """The flat graph as the TS checks read it: numeric ids, named widgets,
    Reroutes spliced out. Returns the graph and number → node id."""
    reroutes = {nid for nid, n in graph.nodes.items() if n.type == "Reroute"}

    def origin(nid: str, slot: int, depth: int = 0) -> tuple[str, int] | None:
        if nid not in reroutes:
            return nid, slot
        lk = graph.link_into(nid, 0)
        return origin(lk.origin, lk.origin_slot, depth + 1) if lk and depth < 64 else None

    num = {nid: i + 1 for i, nid in enumerate(n for n in graph.nodes if n not in reroutes)}
    links: list[dict[str, Any]] = []
    into: dict[tuple[str, int], int] = {}
    outs: dict[tuple[str, int], list[int]] = {}
    for lk in graph.links:
        if lk.target in reroutes:
            continue
        src = origin(lk.origin, lk.origin_slot)
        if src is None or src[0] not in num:
            continue
        lid = len(links) + 1
        links.append({"id": lid, "origin_id": num[src[0]], "origin_slot": src[1],
                      "target_id": num[lk.target], "target_slot": lk.target_slot, "type": lk.type})
        into[(lk.target, lk.target_slot)] = lid
        outs.setdefault(src, []).append(lid)
    nodes: list[dict[str, Any]] = []
    for nid, i in num.items():
        n = graph.nodes[nid]
        vals = widget_values(n)
        nodes.append({
            "id": i, "type": n.type, "mode": n.mode, "title": n.title or n.type,
            "inputs": [{"name": str(s.get("name", "")), "type": str(s.get("type", "")),
                        "link": into.get((nid, k))} for k, s in enumerate(n.inputs)],
            "outputs": [{"name": str(s.get("name", "")), "type": str(s.get("type", "")),
                         "links": outs.get((nid, k), [])} for k, s in enumerate(n.outputs)],
            "widgets": [{"name": k, "value": v} for k, v in vals.items()],
        })
    return {"nodes": nodes, "links": links}, {i: nid for nid, i in num.items()}


def library_ids(db_path: str | os.PathLike[str] | None = None) -> list[str]:
    """Module and bundle ids in the library DB ([] when there is none)."""
    try:
        from engine.db.connection import resolve_db_path

        path = Path(db_path) if db_path else resolve_db_path()
    except Exception:  # noqa: BLE001 - no library is a normal case here
        return []
    if not path.is_file():
        return []
    try:
        with sqlite3.connect(f"file:{path}?mode=ro", uri=True) as conn:
            rows = conn.execute("SELECT id FROM modules UNION SELECT id FROM bundles").fetchall()
    except sqlite3.Error:
        return []
    return [str(r[0]) for r in rows]


def canvas_findings(graph: Graph, library: list[str] | None = None,
                    node_bin: str | None = None) -> tuple[list[Finding], str]:
    """The canvas scans via Node. Returns findings and a note ("" when ran)."""
    exe = node_bin or shutil.which("node")
    if not exe:
        return [], ("Node.js isn't installed, so the canvas checks didn't run "
                    "(structure checks did).")
    if not CHECKS_JS.is_file():
        return [], (f"{CHECKS_JS.name} is missing (run `pnpm build:agent`), so the canvas "
                    "checks didn't run.")
    plain, back = plain_graph(graph)
    plain["libraryUuids"] = library if library is not None else library_ids()
    try:
        proc = subprocess.run(
            [exe, str(CHECKS_JS)], input=json.dumps(plain), capture_output=True,
            text=True, encoding="utf-8", timeout=120, check=False,
        )
    except (OSError, subprocess.TimeoutExpired) as exc:
        return [], f"the canvas checks failed to run: {exc}"
    if proc.returncode != 0:
        tail = (proc.stderr or "").strip().splitlines()[-1:] or ["no output"]
        return [], f"the canvas checks failed: {tail[0]}"
    out: list[Finding] = []
    for f in json.loads(proc.stdout).get("findings", []):
        nid = back.get(int(f["node"]), str(f["node"]))
        node = graph.nodes.get(nid)
        var = f.get("variable") or ""
        what = f"{f['label']}: ${var}" if var else f["label"]
        if f.get("detail"):
            what += f" (when the source picks {f['detail']})"
        fix = CANVAS_FIX.get(f["type"], "")
        if f["type"] == "missing_template_variable" and var.startswith("model_"):
            fix = "WP Model Info sets $model_*: add one to the chain before this node."
        out.append(Finding(
            f["severity"], nid, node.label if node else nid, f["type"], what,
            fix, f.get("row") or "", "canvas",
        ))
    return out, ""


def check_workflow(graph: Graph, *, library: list[str] | None = None,
                   canvas: bool = True) -> CheckResult:
    findings = structure_findings(graph) + render_findings(graph)
    note = "canvas checks skipped"
    ran = False
    if canvas:
        more, note = canvas_findings(graph, library)
        ran = not note
        findings += more
    order = {"error": 0, "warning": 1, "info": 2}
    findings.sort(key=lambda f: (order.get(f.severity, 3), f.node, f.check))
    return CheckResult(findings, ran, note)


def check_text(result: CheckResult) -> str:
    if not result.findings:
        lines = ["No problems found."]
    else:
        counts = {s: sum(f.severity == s for f in result.findings)
                  for s in ("error", "warning", "info")}
        lines = [", ".join(f"{n} {s}{'s' if n != 1 else ''}" for s, n in counts.items() if n) + ":"]
        for f in result.findings:
            row = f" row {f.row}" if f.row else ""
            lines.append(f"[{f.severity}] {f.node_label}{row}: {f.message}")
            if f.fix:
                lines.append(f"    fix: {f.fix}")
    if result.canvas_note and result.canvas_note != "canvas checks skipped":
        lines.append(f"note: {result.canvas_note}")
    return "\n".join(lines)

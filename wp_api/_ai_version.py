"""`/wp/api/ai/version/*`: a version of a whole bundle (`engine/ai/version`).

The browser holds the request, the plan and the accepted texts and sends them
each time; the bundle is read from the library on every request, and each
text is checked again before it counts.
"""
from __future__ import annotations

from typing import Any

from aiohttp import web

from engine.ai import adult as ai_adult
from engine.ai import version as ai_version
from engine.ai.compare import MAX_SEED
from engine.ai.version import ask as ai_ask
from engine.ai.version.tree import asked, part_vars
from engine.db.repositories import BundleRepository, ModuleRepository, TemplateRepository
from engine.importer import commit_import
from wp_api import _ai_client
from wp_api._ai_common import (
    _MAX_PACK_BODY_BYTES,
    _body,
    _enabled_cfg,
    _instruction,
    _with_note,
)
from wp_api._helpers import in_db_thread, json_error, json_ok

Rows = tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]


def _rows(conn: Any) -> Rows:
    return (ModuleRepository(conn).list(), BundleRepository(conn).list(),
            TemplateRepository(conn).list())


def _tree(rows: Rows, bundle_id: Any) -> ai_version.Tree:
    modules, bundles, templates = rows
    bundle = next((b for b in bundles if b["id"] == bundle_id), None)
    if bundle is None:
        raise ai_version.TreeError("save the bundle first: it isn't in the library")
    return ai_version.read_tree(bundle, modules, bundles, templates)


async def _open(request: web.Request, bundle_id: Any) -> ai_version.Tree | web.Response:
    try:
        return await in_db_thread(request, lambda conn: _tree(_rows(conn), bundle_id))
    except ai_version.TreeError as e:
        return json_error(str(e), status=422)


def _text(body: dict[str, Any], key: str, limit: int) -> str:
    got = body.get(key)
    return got.strip()[:limit] if isinstance(got, str) else ""


async def post_version_plan(request: web.Request) -> web.Response:
    """Body: {id, instruction}. What changes and the guide every item is
    written to: {label, guide, items: [{key, kind, name, vars, section,
    nested, texts, calls, change, how}], rules, notes, model}. When the
    model's plan can't be used, every item is ticked and `notes` says so."""
    cfg = _enabled_cfg()
    if isinstance(cfg, web.Response):
        return cfg
    body = await _body(request)
    if isinstance(body, web.Response):
        return body
    instruction = _instruction(body, "say how the new version should differ")
    if isinstance(instruction, web.Response):
        return instruction
    refused = ai_adult.refused_request(instruction)
    if refused:
        return json_error(refused, status=400)
    tree = await _open(request, body.get("id"))
    if isinstance(tree, web.Response):
        return tree
    parts = ai_ask.plan_parts(tree)
    if not parts:
        return json_error("nothing in this bundle has text to change", status=422)
    try:
        answer = await _ai_client.complete_json(
            cfg, system=_with_note(cfg, ai_ask.PLAN_SYSTEM),
            user=ai_ask.plan_prompt(tree, parts, instruction),
            schema=ai_ask.plan_schema(parts), schema_name="bundle_version_plan",
            temperature=0.3, quick=True, max_tokens=ai_ask.plan_tokens(parts))
    except _ai_client.AIError as e:
        return json_error(e.message, status=e.status)
    plan = ai_ask.read_plan(answer, parts)
    says = {i["key"]: i for i in plan["items"]}
    return json_ok({
        "label": plan["label"], "guide": plan["guide"], "model": cfg["model"],
        "items": [{**says[p.key], "kind": p.kind, "name": p.name,
                   "vars": part_vars(p), "section": p.section,
                   "nested": p.nested, "texts": len(asked(p)),
                   "calls": ai_ask.chunks(p)} for p in parts],
        "rules": [p.name for p in tree.parts.values() if p.kind == "constraint"],
        "notes": tree.notes,
    })


async def post_version_item(request: web.Request) -> web.Response:
    """Body: {id, key, at, instruction, guide, how?, note?}. Writes one
    call's worth of an item's texts (`at` counts from 0): {rows: [{slot,
    label, negative, before, after, text}], kept: [{before, why}]}. `text`
    is what the check and the save take; `before` / `after` show refs by
    name."""
    cfg = _enabled_cfg()
    if isinstance(cfg, web.Response):
        return cfg
    body = await _body(request)
    if isinstance(body, web.Response):
        return body
    instruction = _instruction(body, "say how the new version should differ")
    if isinstance(instruction, web.Response):
        return instruction
    refused = ai_adult.refused_request(instruction)
    if refused:
        return json_error(refused, status=400)
    tree = await _open(request, body.get("id"))
    if isinstance(tree, web.Response):
        return tree
    part = tree.parts.get(str(body.get("key")))
    at = body.get("at", 0)
    if part is None or isinstance(at, bool) or not isinstance(at, int) \
            or not 0 <= at < ai_ask.chunks(part):
        return json_error("this item isn't in the bundle any more; plan the version again",
                          status=409)
    slots = ai_ask.chunk(part, at)
    shown = ai_ask.Shown(tree)
    user = ai_ask.item_prompt(
        tree, part, slots, request=instruction, guide=_text(body, "guide", ai_ask.MAX_GUIDE),
        how=_text(body, "how", ai_ask.MAX_HOW), note=_text(body, "note", ai_ask.MAX_NOTE),
        shown=shown)
    around = ai_ask.places(tree, part)
    ask: dict[str, Any] = {
        "system": _with_note(cfg, ai_ask.ITEM_SYSTEM), "schema": ai_ask.item_schema(slots),
        "schema_name": "bundle_version_item", "temperature": 0.5, "quick": True,
        "max_tokens": ai_ask.item_tokens(slots)}
    try:
        texts, problems = ai_ask.read_item(
            await _ai_client.complete_json(cfg, user=user, **ask),
            slots, shown, around, instruction)
        if problems:
            # One re-ask, for the texts that can't be used only.
            again, still = ai_ask.read_item(await _ai_client.complete_json(
                cfg, user=f"{user}\n\n{ai_ask.again_note(slots, problems, shown)}", **ask),
                slots, shown, around, instruction)
            have = {t.lower() for k, t in texts.items() if k.startswith("o:")}
            for k in list(problems):
                if k in again and not (k.startswith("o:") and again[k].lower() in have):
                    texts[k] = again[k]
                    del problems[k]
                elif k in still and still[k] != "it wasn't answered":
                    problems[k] = still[k]
    except _ai_client.AIError as e:
        return json_error(e.message, status=e.status)
    except ValueError as e:
        return json_error(f"the model's answer couldn't be used ({e}). Try again, or a larger "
                          "model.", status=502)
    return json_ok({
        "rows": [{"slot": s.key, "label": s.label, "negative": s.negative,
                  "before": shown.show(s.was), "after": shown.show(texts[s.key]),
                  "text": texts[s.key]} for s in slots if s.key in texts],
        "kept": [{"before": shown.show(s.was), "why": shown.show(problems[s.key])}
                 for s in slots if s.key in problems],
        "model": cfg["model"],
    })


def _applied(rows: Rows, body: dict[str, Any]) -> tuple[ai_version.Tree, list[str], dict[str, Any]]:
    """The bundle with the accepted texts in and its rules moved along."""
    tree = _tree(rows, body.get("id"))
    refused = ai_version.apply_texts(tree, body.get("texts"))
    return tree, refused, ai_version.sync_rules(tree)


async def post_version_check(request: web.Request) -> web.Response:
    """Body: {id, texts: {part: {slot: text}}}. No model call, nothing
    saved: {refused, rules: {changes, warnings}, test, copies, shared,
    blocked, outside, also_in}."""
    body = await _body(request, limit=_MAX_PACK_BODY_BYTES)
    if isinstance(body, web.Response):
        return body

    def run(conn: Any) -> dict[str, Any]:
        rows = _rows(conn)
        tree, refused, rules = _applied(rows, body)
        copied = ai_version.copied_parts(tree)
        return {"refused": refused, "rules": rules, "test": ai_version.run_test(tree, *rows),
                "copies": len(copied), "shared": len(tree.parts) - len(copied),
                "blocked": ai_version.blocked_parts(tree),
                "outside": ai_version.outside_rules(tree),
                "also_in": [b["name"] for b in ai_version.other_bundles(tree, rows[1])]}

    try:
        return json_ok(await in_db_thread(request, run))
    except ai_version.TreeError as e:
        return json_error(str(e), status=422)


async def post_version_prompt(request: web.Request) -> web.Response:
    """Body: {id, texts, seed?}. One prompt before and after, as
    `/ai/compare` answers it."""
    body = await _body(request, limit=_MAX_PACK_BODY_BYTES)
    if isinstance(body, web.Response):
        return body
    seed = body.get("seed", 1)
    if isinstance(seed, bool) or not isinstance(seed, int) or not 0 < seed < MAX_SEED:
        return json_error("seed must be a whole number above 0", status=400)

    def run(conn: Any) -> dict[str, Any]:
        rows = _rows(conn)
        return ai_version.compare_prompt(_applied(rows, body)[0], *rows, start=seed)

    try:
        return json_ok(await in_db_thread(request, run))
    except ai_version.TreeError as e:
        return json_error(str(e), status=422)


async def post_version_save(request: web.Request) -> web.Response:
    """Body: {id, texts, mode: "copy" | "replace", label, name}. One import
    commit; returns {bundle_id, template_id, copied, undo_entry_id}."""
    body = await _body(request, limit=_MAX_PACK_BODY_BYTES)
    if isinstance(body, web.Response):
        return body
    mode = body.get("mode", "copy")
    if mode not in ("copy", "replace"):
        return json_error("mode must be copy or replace", status=400)
    label = ai_ask.clean_label(body.get("label")) or "New version"

    def run(conn: Any) -> dict[str, Any]:
        rows = _rows(conn)
        tree, _, _ = _applied(rows, body)
        if not any(p.payload_changed or p.uses_changed for p in tree.parts.values()):
            raise ai_version.TreeError("nothing would change: accept at least one item")
        blocked = ai_version.blocked_parts(tree) if mode == "replace" else []
        if blocked:
            raise ai_version.TreeError(
                "the library has newer versions of " + ", ".join(blocked[:5])
                + ". Update the bundle first, or save a copy")
        name = _text(body, "name", 80) or f"{tree.root['name']} ({label})"[:80]
        ops = ai_version.save_ops(
            tree, mode=mode, label=label, name=name, templates=rows[2], bundles=rows[1],
            taken={r["id"] for part in rows for r in part})
        done = commit_import(conn, {"adds": ops["adds"], "replaces": ops["replaces"]})
        if not done.get("ok"):
            raise ai_version.TreeError(str(done.get("error") or "it couldn't be saved"))
        return {"bundle_id": ops["bundle_id"], "template_id": ops["template_id"],
                "copied": ops["copied"], "undo_entry_id": done["undo_id"]}

    try:
        return json_ok(await in_db_thread(request, run))
    except ai_version.TreeError as e:
        return json_error(str(e), status=422)

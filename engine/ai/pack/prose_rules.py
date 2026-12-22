"""What a pack written as sentences needs from its graph, settled by the code
after the planner answered (Qwen 4's runs of 2026-12-22, one pack per model).

A tag list forgives a stray pick; a sentence doesn't. A planner note joined
to a spoken line is said aloud, a fresh pick in front of a slot the prompt
already shows says a second city, and an action that doesn't follow its
subject has a bear flap its wings."""
from __future__ import annotations

import re
from typing import Any

from engine.ai.pack import motion
from engine.ai.pack import scene as prose

_SHOT_MARK = re.compile(r"\[\s*shot\s+\d+\s*\]\s*", re.I)


#: "1girl, solo" in front of sentences.
_COUNT_TAGS = re.compile(r"(?:^|(?<=,))\s*(?:\d(?:girl|boy)s?|solo)\s*(?:,|\.?$)", re.I)
_ADULTS = re.compile(r"\badults?\b(?!\s+(?:content|pack|theme|humou?r|scenes?|only))", re.I)
_CHILD_LOOK = re.compile(r"\bschool[\s_-]?(?:swim\w*|girls?|boys?|uniforms?)\b|\bsukumizu\b|"
                         r"\brandoseru\b", re.I)
_AGE_NOTE = "everyone is an adult"


def name_adults(graph: dict[str, Any], request: str, no_negative: bool) -> list[str]:
    """A request that says its people are adults gets it said in the prompt:
    Qwen 4 left it out of a "anime girls (adults)" pack and offered a school
    swimsuit (2026-12-22)."""
    if not _ADULTS.search(request or ""):
        return []
    who = next((s for s in graph["slots"] if s["var"] == graph.get("anchor")),
               graph["slots"][0] if graph["slots"] else None)
    if who is not None and _AGE_NOTE not in who["what"]:
        who["what"] = "; ".join(x for x in (who["what"].rstrip(". "), _AGE_NOTE) if x)
    t = graph["template"]
    if graph.get("style") == "tags":
        said = " ".join([t["lead"], t["tail"], *(f["text"] for f in graph["fixed"])])
        if not _ADULTS.search(said):
            t["lead"] = ", ".join(x for x in (t["lead"].strip(" ,"), "adult") if x)
    if not no_negative:
        have = {x.strip().lower() for x in t["negative"].split(",")}
        t["negative"] = ", ".join([x for x in [t["negative"].strip(" ,")] if x]
                                  + [w for w in ("child", "loli") if w not in have])
    return ["The request says adults, so the prompt does too"]


def is_adults(graph: dict[str, Any]) -> bool:
    return any(_AGE_NOTE in s["what"] for s in graph["slots"])


def child_look(graph: dict[str, Any], text: str) -> bool:
    """Whether an option dresses the adults of the request as pupils."""
    return is_adults(graph) and bool(_CHILD_LOOK.search(text))


def adult_lines(graph: dict[str, Any]) -> list[str]:
    return ["Everyone in this pack is an adult: options that describe a person say so in words "
            "(\"a woman in her thirties\"), and none has school clothes or anything childlike."] \
        if is_adults(graph) else []


def _end(slot: str, axis: str = "") -> dict[str, str]:
    return {"slot": slot, "axis": axis, "value": ""}


def _agree(src: dict[str, Any], dst: dict[str, Any], axis: str) -> dict[str, Any]:
    own = {a["name"]: a["values"] for a in src["axes"]}[axis]
    theirs = {a["name"]: a["values"] for a in dst["axes"]}[axis]
    return {"kind": "agree", "from": _end(src["name"], axis), "words": [],
            "to": _end(dst["name"], axis), "values": [v for v in own if v in theirs]}


def _shared_axis(a: dict[str, Any], b: dict[str, Any]) -> str:
    theirs = {x["name"]: set(x["values"]) for x in b["axes"]}
    return next((x["name"] for x in a["axes"]
                 if len(set(x["values"]) & theirs.get(x["name"], set())) >= 2), "")


def _spoken(graph: dict[str, Any]) -> list[str]:
    """Spoken and written words stand alone: nothing is joined to them and
    they never come out empty."""
    said = prose.quoted_reads(graph["template"])
    slots = {s["name"]: s for s in graph["slots"] if s["var"] in said}
    lines: list[str] = []
    for s in slots.values():
        s["sometimes_none"] = 0
    gone = [r for r in graph["relations"]
            if (r["kind"] == "append" and r.get("var") in said)
            or (r["kind"] == "draw" and r["to"]["slot"] in slots)]
    for r in gone:
        name = r["to"]["slot"] if r["kind"] == "draw" else f"${r['var']}"
        lines.append(f"{name}: nothing is added to words that are spoken or written, so the "
                     f"rule from {r['from']['slot']} went")
    graph["relations"] = [r for r in graph["relations"] if r not in gone]
    return lines


def _shown_draws(graph: dict[str, Any]) -> list[str]:
    """A draw from a slot the prompt shows as well rolls that slot a second
    time ("Tokyo" titled "Cairo"): the two agree on the axis they share, and
    without one the draw goes."""
    shown = {s["name"]: s for s in graph["slots"] if s["show"] == "prompt"}
    lines: list[str] = []
    kept: list[dict[str, Any]] = []
    for r in graph["relations"]:
        src, dst = shown.get(r["from"]["slot"]), shown.get((r.get("to") or {}).get("slot") or "")
        if r["kind"] != "draw" or src is None or dst is None:
            kept.append(r)
            continue
        axis = _shared_axis(src, dst)
        linked = any(x["kind"] in ("agree", "accepts") and x["from"]["slot"] == src["name"]
                     and x["to"]["slot"] == dst["name"] for x in graph["relations"])
        if axis and not linked:
            kept.append(_agree(src, dst, axis))
        lines.append(f"{dst['name']} " + (f"follows the {src['name']} picked" if axis or linked
                     else f"no longer rolls {src['name']} a second time")
                     + ": the prompt shows both")
    graph["relations"] = kept
    return lines


def _action_follows(graph: dict[str, Any]) -> list[str]:
    """The action of a video pack agrees with its subject when the subject
    comes in kinds other slots already follow (water and land animals)."""
    if not motion.is_video(graph):
        return []
    by_var = {s["var"]: s for s in graph["slots"]}
    lines: list[str] = []
    for act in [s for s in graph["slots"] if s["show"] == "prompt" and motion.is_action(s)]:
        before = prose.read_before(graph["template"], act["var"])
        who = by_var.get(before) or by_var.get(graph.get("anchor") or "")
        if who is None or who is act or any(
                r["kind"] in ("agree", "accepts")
                and r["from"]["slot"] in (who["name"], act["name"])
                and (r.get("to") or {}).get("slot") in (who["name"], act["name"])
                or r["from"]["slot"] == act["name"]
                and (r.get("to") or {}).get("slot") == who["name"] for r in graph["relations"]):
            continue
        # Rules for some kinds only ("fish only swims") leave the others free:
        # a gorilla hovered "with rapid wing beats".
        ruled = {r["from"]["value"] for r in graph["relations"]
                 if r["from"]["slot"] == who["name"]
                 and (r.get("to") or {}).get("slot") == act["name"]}
        axis = _shared_axis(who, act) or next(
            (r["from"]["axis"] for r in graph["relations"] if r["from"]["slot"] == who["name"]
             and r["kind"] in ("agree", "accepts") and r["from"]["axis"]), "")
        own = next((a for a in who["axes"] if a["name"] == axis), None)
        # One value per name would make the action a copy of the subject list.
        if own is None or not 2 <= len(own["values"]) <= 6:
            continue
        if not any(a["name"] == axis for a in act["axes"]):
            act["axes"].append({**own, "values": list(own["values"])})
        link = _agree(who, act, axis)
        if ruled & set(link["values"]):
            # An agree covers every shared value, so the partial rules go.
            graph["relations"] = [r for r in graph["relations"] if not (
                r["from"]["slot"] == who["name"] and r["from"]["axis"] == axis
                and r["from"]["value"] in link["values"]
                and (r.get("to") or {}).get("slot") == act["name"])]
        graph["relations"].append(link)
        lines.append(f"{act['name']} follows {who['name']} on {axis}: it can only do what that "
                     "kind can")
    return lines


def fit_sentences(graph: dict[str, Any]) -> list[str]:
    """Settle the graph of a pack written as sentences. Returns the lines
    saying what changed."""
    if graph.get("style") == "tags" or not prose.reads(graph["template"].get("text") or ""):
        return []
    from engine.ai import guide
    from engine.ai.pack.graph import model_families
    fams = model_families(graph)
    for f in graph["fixed"]:
        f["text"] = guide.unnamed(f["text"], fams) or f["text"]
    graph["template"]["text"] = guide.unnamed(graph["template"]["text"], fams)
    for f in graph["fixed"]:
        f["text"] = _SHOT_MARK.sub("", f["text"]).strip() or f["text"]
        f["text"] = prose.fit_option(f["text"], graph["template"], f["var"])
    lead = _SHOT_MARK.sub("", graph["template"]["lead"])
    graph["template"]["lead"] = _COUNT_TAGS.sub("", lead).strip(" ,.")
    for r in graph["relations"]:
        if r["kind"] == "derive" and prose.usage(graph["template"], r["var"]):
            for k in ("text", "otherwise"):
                r[k] = prose.fit_option(r.get(k) or "", graph["template"], r["var"])
    names = {s["var"]: f"{s['name']} {s['var']}" for s in graph["slots"]}
    graph["template"]["text"] = prose.no_echo(graph["template"]["text"], names)
    return _shown_draws(graph) + _spoken(graph) + _action_follows(graph)

"""Something has to happen in a video prompt.

A video model films what the prompt says is going on. "A dancer, white tutu,
dynamic pose" is a photo; "she turns slowly, the tutu lifting" is a clip, and
so is a quiet one where only the wind moves her hair or she breathes. A camera
move alone isn't enough: it films a statue. ``happens`` reads a text for that,
``ensure_motion`` gives a video pack whose plan has no action one."""
from __future__ import annotations

import re
from typing import Any

from engine.ai.pack import scene as prose

#: Movements by their stem, as regexes: people, animals, things and weather.
_STEMS = (
    "walk|stroll|stride|run|sprint|jog|race|rush|hurr(?:y|i)|march|wander|pac|creep|crawl|climb|"
    "jump|leap|hop|skip|bounc|div|swim|paddl|fl(?:y|i)|soar|glid|hover|land|perch|gallop|trot|"
    "prowl|stalk|chas|pounc|hunt|graz|chew|bit|eat|drink|sip|lick|sniff|dig|drum|"
    "danc|spin|twirl|whirl|pirouett|turn|twist|rotat|roll|sway|swing|rock|lean|bend|bow|crouch|"
    "kneel|rise|ris|stand(?:s)? up|stretch|reach|lift|lower|rais|drop|throw|toss|catch|"
    "kick|punch|strik|swat|hit|push|pull|drag|grab|grip|hold(?:s)? out|hand|pass|plac|set|pour|"
    "stir|wip|fold|open|clos|slid|slip|tap|clap|snap|stomp|stamp|strum|pluck|play|bow|sing|hum|"
    "whistl|blow|breath|exhal|inhal|sigh|blink|smil|laugh|grin|frown|nod|wav|shak|shiver|"
    "trembl|quiver|shrug|glanc|look(?:s)? (?:up|back|away|down|over)|star|gaz|wink|cr(?:y|i)|"
    "speak|talk|whisper|shout|say|ask|answer|call|repl(?:y|i)|"
    "flutter|ripple?|billow|flap|drift|float|swirl|curl|flicker|shimmer|glint|glow(?:s)? brighter|"
    "puls|flow|trickl|drip|splash|spray|splatter|patter|fall|tumbl|settl|scatter|spill|"
    "sweep|brush|tug|rustl|stir|crash|break|crumbl|burst|explod|erupt|melt|burn|smok|steam|"
    "bubbl|boil|unfurl|unfold|bloom|grow|shrink|spread|mov|shift|slow|quicken|approach|cross|"
    "pass|emerg|track|vanish|disappear|appear|arriv|leav|enter|exit|follow|circl|rid|driv|sail|row|"
    "skat|surf|ski|cycl|pedal|spar|fight|duck|dodg|weav|step|shuffl|slither|hatch|peck|beat|"
    "flick|toss|writ|draw|paint|cook|chop|knead|work|serv|gestur|point|beckon|embrac|hug|kiss"
)
#: What follows a verb, not a noun ("running shoes", "stone steps, moss").
_AFTER = (r"(?=\s+(?:an?|the|her|his|its|their|them|him|it|at|in|on|into|onto|over|under|"
          r"beneath|through|across|along|around|past|by|with|from|to|toward|towards|against|behind|beside|between|"
          r"up|down|out|off|away|back|forward|low|high|softly|once|twice|and|as|while|for|of|"
          r"before|after|where|one|two|\w+ly|<d>|\$\w)|\s*[:.;,!?]|\s*$)")
_ING = re.compile(rf"\b(?:{_STEMS})\w?ing\b{_AFTER}", re.I)
_VERB = re.compile(rf"\b(?:{_STEMS})(?:e?s)\b{_AFTER}", re.I)
#: The same with a plural subject ("curtains sway"): only words no one uses as
#: a noun, so "a dance on stage" is none.
_BASE = re.compile(r"\b(?:sway|flutter|ripple|billow|drift|swirl|flicker|shimmer|breathe|tremble|"
                   r"hurry|rush|rustle|glide|scatter|tumble|unfold|move|fall|blow|walk|wander|"
                   r"sing|laugh|bend|lift|settle|shake|shiver)\b" + _AFTER, re.I)
#: Plural nouns that read like verbs: they count only after a subject.
_NOUNS = re.compile(r"\b(?:steps|waves|sets|hands|lands|works|plays|streams|curls|falls|rows|"
                    r"drums|bows|sails|rocks|passes|beats|points|slips|folds|spreads|breaks|"
                    r"stars|drops|rolls|turns|looks|calls|leaves|rides|drives|swings|slides)\b",
                    re.I)
_SUBJECT = re.compile(r"(?:\b(?:he|she|it|who|that|which|and|one|then|slowly|gently|softly)|\w+ly|"
                      r"\$\w+|\b(?:an?|the|her|his|its)(?:\s+[\w'-]+){1,3})\s+$", re.I)
#: The camera's own move, up to where something else is said to happen.
_CAMERA = re.compile(
    r"\b(?:camera|dolly|crane|drone|steadicam|handheld|zoom|pan|tilt|orbit|push-in|pull-back|pull-out)\b"
    r".*?(?=\b(?:as|while|when|until|on)\b|[.;,!?](?:\s|$)|$)"
    r"|\b(?:shot|frame|framing|view|lens)\b(?:\s+(?:slowly\s+)?(?:follow|mov|clos|pass|open|"
    r"drift|glid|track|circl|ris|lower|push|pull)\w*)?", re.I | re.S)

#: A slot that says what happens, by its name, variable or description.
_ACTION = re.compile(r"\b(?:actions?|activit(?:y|ies)|moves?|movements?|motions?|gestures?|"
                     r"doing|happens?|happening)\b", re.I)
_CAMERA_SLOT = re.compile(r"\b(?:camera|shot|framing|lens|angle)\b", re.I)
#: A request for clips that names no model.
_VIDEO_ASK = re.compile(r"\b(?:text|image)[- ]to[- ]video\b|\b[ti]2v\b|\bvideo\s+(?:packs?|clips?|"
                        r"prompts?|models?|generation)\b", re.I)

_WHAT = ("what visibly happens during the clip, as a clause in the present tense with its own "
         "subject: one thing the subject does from start to end, or in a quiet clip what moves "
         "(wind in the hair, cloth swaying, a slow breath)")


def happens(text: str) -> bool:
    """Whether ``text`` says that something moves or is done, the camera's
    own move left out. MiniMax H3's sound fields don't count either: a
    sound isn't seen."""
    scene = prose.split_fields(text or "")[0]
    scene = _CAMERA.sub(" ", scene)
    if _ING.search(scene) or _BASE.search(scene):
        return True
    return any(not _NOUNS.fullmatch(m.group(0)) or _SUBJECT.search(scene[:m.start()])
               for m in _VERB.finditer(scene))


def is_action(slot: dict[str, Any]) -> bool:
    """Whether a slot holds what happens in the clip (never the camera's
    move)."""
    name = f"{slot.get('name') or ''} {(slot.get('var') or '').replace('_', ' ')}"
    if _CAMERA_SLOT.search(name):
        return False
    return bool(_ACTION.search(name)
                or (_ACTION.search(slot.get("what") or "")
                    and not _CAMERA_SLOT.search(slot.get("what") or "")))


def is_video(graph: dict[str, Any], request: str = "") -> bool:
    """Whether the pack makes clips: every model it names makes video, or it
    names none and the request asks for video."""
    from engine.ai import guide
    from engine.ai.pack.graph import model_families
    fams = set(model_families(graph))
    return fams <= guide.VIDEO_FAMILIES if fams else bool(_VIDEO_ASK.search(request or ""))


def ensure_motion(graph: dict[str, Any], request: str = "") -> list[str]:
    """Give a video pack in which nothing happens an Action slot, read in
    the scene before the camera's move. Returns the line saying so."""
    if not graph.get("slots") or not is_video(graph, request):
        return []
    template = graph["template"]
    text = template.get("text") or ""
    shown = [s for s in graph["slots"] if s["show"] == "prompt"]
    if any(is_action(s) for s in shown) or happens(text) \
            or any(happens(f["text"]) for f in graph["fixed"]):
        return []
    taken = {s["var"] for s in graph["slots"]} | {f["var"] for f in graph["fixed"]} \
        | {i["var"] for i in graph.get("inputs") or []} | set(template["order"])
    names = {s["name"].lower() for s in graph["slots"]}
    var = next(v for v in ("action", "motion", "clip_action", "clip_motion", "what_happens")
               if v not in taken)
    name = next(n for n in ("Action", "Motion", "Clip action", "Clip motion", "What happens")
                if n.lower() not in names)
    like = shown[0] if shown else graph["slots"][0]
    graph["slots"].append({**like, "name": name, "var": var, "what": _WHAT, "show": "prompt",
                           "pick": "", "hold": False, "sometimes_none": 0, "axes": []})
    cam = {s["var"] for s in graph["slots"] if _CAMERA_SLOT.search(f"{s['name']} {s['what']}")}
    order = template["order"]
    at = next((i for i, v in enumerate(order) if v in cam), len(order))
    order.insert(at, var)
    if text:
        parts = re.split(r"(?<=[.!?])\s+", text)
        spot = next((i for i, p in enumerate(parts) if i and (
            re.search(r"\bcamera\b", p, re.I) or set(prose.reads(p)) & cam)), len(parts))
        parts.insert(spot, f"As the clip plays, ${var}.")
        template["text"] = " ".join(parts)
    return [f"Added {name}: a video prompt has to say what happens, and nothing in the plan moved"]


def action_lines(graph: dict[str, Any], slot: dict[str, Any]) -> list[str]:
    """What the call writing a video pack's action options is told."""
    if not is_video(graph) or slot["show"] != "prompt" or not is_action(slot):
        return []
    who = next((s for s in graph["slots"] if s["var"] == graph.get("anchor") and s is not slot),
               None)
    return ["This is what happens in the clip: every option says a movement one can see, with a "
            "verb (\"strums the guitar, head nodding to the beat\", \"breathes slowly while the "
            "wind lifts her hair\"), never a pose, a mood or a style name."
            + (f" Every pick of {who['name']} ({who['what'] or who['name']}) that can meet an "
               "option must really be able to do it." if who else "")]

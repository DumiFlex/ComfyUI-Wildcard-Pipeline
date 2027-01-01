"""Mistakes in finished prompts, counted over all the runs.

Hints only: nothing here refuses or fails anything. Each rule stays quiet
where a prompt may well be meant that way ("very very", a tag like ``:)``,
a part repeated after BREAK), since a list with false alarms is not read.
"""
from __future__ import annotations

import json
import re
from collections.abc import Iterator
from typing import Any

from engine.ai import guide
from engine.ai.pack.graph import PONY_ONLY
from wp_agent.runner import RunResult
from wp_agent.workflow import Graph

_TWICE = re.compile(r"(?<![\w'-])([^\W\d_]+)[ \t]+\1(?![\w'-])", re.I)
_TWICE_FINE = frozenset(
    "had that is was do very so really much many more long far bye ha no yes now big little old "
    "knock night pom yo tut cha can bora dum boo blah walla choo tic go up again what who "
    "there here in on out".split())
_ARTICLES = re.compile(r"(?<![\w'-])(?:a|an|the)[ \t]+(?:a|an|the)(?![\w'.-])", re.I)
_A_VOWEL = re.compile(r"(?<![\w'.-])a[ \t]+(?!(?:uni(?!n|m)|us[aeiu]|ut[ei]|eu|ew|one\b|once|"
                      r"ur[aei]|ub[iou]|ufo|uk|usb|ui\b))[aeiou][a-z]+", re.I)
_AN_CONSONANT = re.compile(r"(?<![\w'.-])an[ \t]+(?!h(?:our|on|eir|erb|ist))"
                           r"[bcdfghjklmnpqrstvwz][aeiouyrl][a-z]+")
_HANGING = re.compile(r"(?<![\w'-])(with|wearing|holding|of|and|a|an|the|at|from)[ \t]*"
                      r"(?:,|\.(?!\w)|;|$)", re.I | re.M)
_LEFT = (
    (re.compile(r"@\{[^}]*\}?"), "a reference that wasn't filled in"),
    (re.compile(r"(?<!\$)\$\$?[A-Za-z_]\w*(?:\.\w+)*"), "a variable that wasn't filled in"),
    (re.compile(r"\{(?:=[^{}]*|[^{}:\"]*\|[^{}\"]*)\}"), "a pick or sum that wasn't worked out"),
    (re.compile(r"(?<![\w_])__[\w./*-]*\w__(?![\w_])"), "a wildcard file name"),
)
_FACE = re.compile(r"(?<!\w)[>x}]?[:;=8][-^'o]?[()\[\]{}<>]+|\\[()\[\]{}]|(?<!\w)[(\[]?[\^oOuUtT]_"
                   r"[\^oOuUtT][)\]]?")
_PARTS = re.compile(r"\bBREAK\b|\bAND\b|\n\s*\n|\|")
_WEIGHTED = re.compile(r"\(([^()]+):\s*[\d.]+\)")
_QUALITY = re.compile(r"(?<![\w-])(masterpiece|best quality|absurdres|score_\d\w*)(?![\w-])", re.I)
#: Families with score tags of their own ("score_7" for Anima).
_SCORES = frozenset({"pony", "anima"})
_PAIRS = {")": "(", "]": "[", "}": "{"}
MOST = 12


def _brackets(text: str) -> str | None:
    """The first bracket without its other half, or None."""
    open_: list[tuple[str, int]] = []
    bare = _FACE.sub(lambda m: " " * len(m[0]), text)
    for i, c in enumerate(bare):
        if c in "([{":
            open_.append((c, i))
        elif c in _PAIRS:
            if re.search(r"(?:^|[\s,])\w$", bare[max(0, i - 2):i]) and c == ")" and not open_:
                continue  # "a) first"
            if not open_ or open_[-1][0] != _PAIRS[c]:
                return f"{c} without its {_PAIRS[c]}"
            open_.pop()
    if not open_:
        return None
    back = {v: k for k, v in _PAIRS.items()}[open_[-1][0]]
    return f"{open_[-1][0]} without its {back}"


def _tags(text: str) -> list[str]:
    bare = _WEIGHTED.sub(r"\1", text)
    out = [re.sub(r"\s+", " ", t).strip(" ()[]{}.").lower() for t in bare.split(",")]
    return [t for t in out if t and len(t.split()) <= 5]


def _is_json(text: str) -> bool:
    if not text.lstrip().startswith(("{", "[")):
        return False
    try:
        return isinstance(json.loads(text), (dict, list))
    except ValueError:
        return False


def _in_text(text: str, where: str) -> Iterator[tuple[str, str]]:
    """(problem, the words it is about) of one prompt or negative."""
    found: list[str] = []
    for m in _ARTICLES.finditer(text):
        yield f"{m[0].lower()!r} twice or mixed up{where}", m[0]
        found.append(m[0])
    for m in _TWICE.finditer(text):
        if m[1].lower() not in _TWICE_FINE and m[0] not in found:
            yield f"the word {m[0].lower()!r} twice{where}", m[0]
    for rx, right in ((_A_VOWEL, "an"), (_AN_CONSONANT, "a")):
        for m in rx.finditer(text):
            word = m[0].split()[1]
            if not word.isupper() and word.lower() not in ("and", "an", "a"):
                yield f"{m[0].lower()!r}: should be {right!r}{where}", m[0]
    for rx, what in _LEFT:
        for m in rx.finditer(text):
            yield f"{m[0]!r} is {what}{where}", m[0]
    for m in _HANGING.finditer(text):
        if re.search(r"(?:^|\W)(?:type|vitamin|class|grade|plan|group|team|size|cup|option|looking|"
                     r"staring|made|and|the)[ \t]+$", text[:m.start()], re.I):
            continue  # "blood type a", "looking at"
        yield f"{m[1].lower()!r} with nothing after it{where} (an empty pick?)", m[0]
    if not _is_json(text) and (bad := _brackets(text)):
        yield f"{bad}{where}", bad[0]


def _in_frame(pos: str, neg: str, family: str) -> Iterator[tuple[str, str]]:
    if not pos.strip():
        yield "the prompt is empty", ""
    yield from _in_text(pos, "")
    yield from _in_text(neg, " in the negative")
    label = guide.FAMILY_LABEL.get(family, family)
    prose = family in guide.PROSE_FAMILIES
    if not prose and not _is_json(pos):
        for part in _PARTS.split(pos):
            tags = _tags(part)
            for t in dict.fromkeys(t for t in tags if tags.count(t) > 1):
                yield f"{t!r} is listed twice", t
    both = set(_tags(pos)) & set(_tags(neg))
    for t in sorted(both):
        yield f"{t!r} is in the prompt and in the negative", t
    if not family:
        return
    if family not in _SCORES and (m := PONY_ONLY.search(pos)) and not prose:
        yield f"{m[0]!r} is a tag only Pony reads, and this is {label}", m[0]
    if prose:
        if m := _QUALITY.search(pos):
            yield f"{label} reads sentences: quality tags like {m[0]!r} do nothing", m[0]
        if m := _WEIGHTED.search(pos):
            yield f"{label} doesn't read weights like {m[0]!r}", m[0]
    if family in guide.NO_NEGATIVE_FAMILIES and neg.strip():
        yield f"{label} ignores the negative prompt: say what should be there instead", ""


def _around(text: str, words: str) -> str:
    i = text.find(words) if words else -1
    if i < 0:
        return text[:120] + ("…" if len(text) > 120 else "")
    a, b = max(0, i - 40), i + len(words) + 40
    return ("…" if a else "") + text[a:b] + ("…" if b < len(text) else "")


def hints(results: list[RunResult], family: str = "") -> list[dict[str, Any]]:
    """What to look at in the prompts the runs printed, the most frequent
    first: how many prompts have it, and one example."""
    seen: dict[tuple[str, str], dict[str, Any]] = {}
    total: dict[str, int] = {}
    for res in results:
        for out in res.outputs:
            if out.get("cleaned"):
                continue
            node = str(out["node"])
            for fr in out["frames"]:
                total[node] = total.get(node, 0) + 1
                pos, neg = str(fr.get("positive") or ""), str(fr.get("negative") or "")
                here: set[str] = set()
                for problem, words in _in_frame(pos, neg, family):
                    if problem in here:
                        continue
                    here.add(problem)
                    hit = seen.setdefault((node, problem), {
                        "node": node, "problem": problem, "prompts": 0, "of": 0,
                        "example": _around(neg if "in the negative" in problem and words in neg
                                           else pos, words)})
                    hit["prompts"] += 1
    for (node, _), h in seen.items():
        h["of"] = total[node]
    return sorted(seen.values(), key=lambda h: -h["prompts"] / h["of"])


def shown(found: list[dict[str, Any]]) -> list[Any]:
    more = len(found) - MOST
    return [*found[:MOST], *([f"… {more} more"] if more > 0 else [])]


def family_of(graph: Graph, results: list[RunResult], model: dict[str, str] | None) -> str:
    """The model family the prompts are for, or "" when that isn't clear:
    what was passed, what WP Model Info wrote, or the one checkpoint loaded."""
    said = [str(v) for k in ("variant", "name", "family") if (v := (model or {}).get(k))]
    for ctx in (results[0].contexts if results else []):
        for fr in ctx["frames"][:1]:
            said += [str(fr["vars"].get(f"model_{k}") or "") for k in ("variant", "name", "family")]
    for text in said:
        if key := guide.family(text):
            return key
    found = set()
    for n in graph.nodes.values():
        if re.search(r"checkpoint|unet|diffusionmodel", n.type, re.I):
            for v in n.widgets_values if isinstance(n.widgets_values, list) else []:
                if isinstance(v, str) and re.search(r"\.(?:safetensors|ckpt|gguf|sft)$", v, re.I):
                    found.add(guide.family(v))
    return found.pop() if len(found) == 1 else ""

"""A pack's prompt as prose: the sentences the planner writes around the
picks (the graph template's ``text``, ``sound`` and ``music``), and the
layout MiniMax H3 reads.

Models that read natural language want a described scene, not the picks
joined by commas (the makers' guides in /pr-drafts/model-prompt-formats-
2026-12-22.md). The model writes the sentences, since only it can; the code
holds them to the graph: every pick the prompt should show is read, nothing
the graph dropped is, and a model with a fixed layout (H3's three labelled
fields) gets it from here whatever the answer looked like."""
from __future__ import annotations

import re
from typing import Any

from engine.ai.pack._common import _clean

#: Longest prompt text the planner writes (H3's scene field runs long).
MAX_SCENE = 1600
MAX_SOUND = 500

#: MiniMax H3's fields, in its order.
H3_SCENE, H3_SOUND, H3_MUSIC = (
    "integrated_multimodal_description", "overall_soundscape", "non_diegetic_music")
#: The labels, also as the model writes them in words ("Overall soundscape:").
_H3_LABEL = re.compile(r"\s*\b(integrated[ _]multimodal[ _]description|overall[ _]soundscape|"
                       r"non[-_ ]diegetic[ _]music)\s*:\s*", re.I)
#: Seconds H3 makes by default: where a later shot with no time is put.
_H3_SECONDS = 5.0

_READ = re.compile(r"(?<!\$)\$([A-Za-z_]\w*)((?:\.[A-Za-z0-9_]+)*)")
#: An article in front of a pick: the options carry their own ("an old
#: fisherman"), so "a $person" would print "a an old fisherman".
_ARTICLE = re.compile(r"\b(?:an?|the)\s+(?=\$[A-Za-z_])", re.I)
#: Joining words a taken-out read leaves behind.
_JOIN = (r"(?:\s+(?:with|and|or|in|of|on|at|under|by|from|to|into|as|the|an?|wearing|holding|"
         r"carrying|while))*\s*")
_SAYS = r"\b(?:says?|asks?|shouts?|whispers?|calls? out|replies|answers|sings?|yells?|murmurs?)\b"
_QUOTED = re.compile(rf"({_SAYS}[^\"“<.!?\[\]]{{0,40}}?)[\"“]([^\"”]+)[\"”]", re.I)
_BARE_LINE = re.compile(rf"({_SAYS}\s*[,:]?)\s*(\$[A-Za-z_]\w*)(?!\w)", re.I)
_SHOT = re.compile(r"\[?\bshot\s+(\d+)\b\]?\s*[:.,-]?\s*", re.I)
_SENTENCES = re.compile(r"(?<=[.!?])\s+(?=[A-Z\[$\"“])")
_TIME = re.compile(r"\s*(?:at\s+)?\d{2}:\d{2}(?:\.\d+)?", re.I)


def reads(text: str) -> list[str]:
    """The variables ``text`` reads, in order, each once."""
    return list(dict.fromkeys(m.group(1) for m in _READ.finditer(text or "")))


def tidy(text: str) -> str:
    """The gaps a taken-out read leaves in a sentence closed again."""
    out = re.sub(r"[ \t]{2,}", " ", text)
    out = re.sub(r"\s*,(?:\s*,)+", ",", out)
    out = re.sub(r"(?<=\w)\.\s*,", ",", out)
    out = re.sub(r"\s*,\s*(?=[.!?](?:\s|$))", "", out)
    out = re.sub(r"\s+(?=[,.!?](?:\s|$))", "", out)
    out = re.sub(r"(?<=[.!?])(?:\s*[.!?])+(?=\s|$)", "", out)
    return re.sub(r"^[\s,.]+", "", out).strip()


def without(text: str, var: str) -> str:
    """``text`` without its reads of ``$var`` and the joining words that led
    to each one ("a dancer with $hat on a stage" → "a dancer on a stage")."""
    if not text:
        return text
    # "The camera as she turns", "\"\" in large letters": the sentence goes.
    read = r"\$" + re.escape(var)
    hangs = re.compile(rf"\bcamera\s+{read}(?!\w)|[\"“]{read}[\"”]", re.I)
    text = " ".join(p for p in _SENTENCES.split(text) if not hangs.search(p))
    gone = re.compile(_JOIN + r"\$" + re.escape(var) + r"(?!\w)(?:\.[A-Za-z0-9_]+)*", re.I)
    return tidy(gone.sub("", text))


def names_to_vars(text: str, by_name: dict[str, str]) -> str:
    """``$Street Musician`` (a slot's name behind a dollar) as ``$musician``,
    the variable it means; the names with a space first, longest first."""
    for name in sorted((n for n in by_name if " " in n), key=len, reverse=True):
        text = re.sub(r"\$" + re.escape(name) + r"(?!\w)", f"${by_name[name]}", text, flags=re.I)
    return _READ.sub(lambda m: f"${by_name.get(m.group(1).lower(), m.group(1))}{m.group(2)}",
                     text)


def split_fields(text: str) -> tuple[str, str, str]:
    """``(scene, sound, music)`` of a text that carries H3's labels, else
    the text as the scene."""
    parts = _H3_LABEL.split(text)
    if len(parts) < 3:
        return text, "", ""
    found = {re.sub(r"[- ]", "_", parts[i].lower()): parts[i + 1].strip()
             for i in range(1, len(parts) - 1, 2)}
    scene = found.get(H3_SCENE) or parts[0].strip()
    return scene, found.get(H3_SOUND, ""), found.get(H3_MUSIC, "")


def parse(raw: dict[str, Any]) -> dict[str, str]:
    """The template answer's prose fields, cleaned: ``{text, sound, music}``."""
    text, sound, music = split_fields(_clean(raw.get("text"), MAX_SCENE))
    out = {"text": text, "sound": _clean(raw.get("sound"), MAX_SOUND) or sound,
           "music": _clean(raw.get("music"), MAX_SOUND) or music}
    return {k: tidy(_ARTICLE.sub("", _H3_LABEL.sub(" ", v).strip())) for k, v in out.items()}


def once(fields: dict[str, str], names: dict[str, str]) -> dict[str, str]:
    """Each pick read once: a later read says the slot's name in plain words
    ("keeping $animal in frame" → "keeping the animal in frame"), or the
    whole pick stood there twice ("across outdoor", "from the surrounding a
    kelp forest"; Qwen 4, 2026-12-22). Words to be written or spoken keep
    their read: a poster says its city and shows it. ``names``: variable →
    slot name."""
    seen: set[str] = set()
    out: dict[str, str] = {}
    # A line is spoken, never told first as well.
    seen |= {v for m in re.finditer(r"<d>(.*?)</d>", fields.get("text") or "")
             for v in reads(m.group(1))}
    for field, text in fields.items():
        def plain(m: re.Match[str], text: str = text) -> str:
            var = m.group(1)
            before = text[:m.start()]
            if var not in names or m.group(2) or re.search(r"[\"“]$|<d>[^<]*$", before):
                return m.group(0)
            if var not in seen:
                seen.add(var)
                return m.group(0)
            word = names[var].lower().replace("_", " ")
            if not before.strip() or re.search(r"[.!?\]]\s*$", before):
                return f"The {word}"
            return word if re.search(r"\b(?:the|an?|his|her|its|their)\s+(?:\w+\s+){0,2}$",
                                     before, re.I) else f"the {word}"
        said = _READ.sub(plain, text)
        for name in names.values() if said != text else ():
            # A later read that was the whole sentence says nothing now.
            said = re.sub(r"(?:^|(?<=[.!?]))\s*The " + re.escape(name.lower().replace("_", " "))
                          + r"[.!?](?=\s|$)", "", said).strip()
        out[field] = said
    return out


def _sentence(text: str) -> str:
    """``text`` ending as a sentence does."""
    text = text.strip()
    return text if not text or re.search(r"[.!?][\"”)]*$|</d>$", text) else text + "."


def _h3_scene(text: str) -> str:
    """H3's first field: shots marked ``[Shot N]``, a time on every shot
    after the first, spoken words in ``<d>[Language] …</d>``."""
    text = _QUOTED.sub(lambda m: f"{m.group(1).rstrip()} <d>[English] {m.group(2).strip()}</d>",
                       text)
    text = _BARE_LINE.sub(lambda m: f"{m.group(1).rstrip(' ,:')}: <d>[English] {m.group(2)}</d>",
                          text)
    text = re.sub(r"<d>\s*(?!\[)", "<d>[English] ", text)
    shots = max([int(m.group(1)) for m in _SHOT.finditer(text)] or [1])

    def mark(m: re.Match[str]) -> str:
        n = int(m.group(1))
        out = f"[Shot {n}] "
        if n > 1 and not _TIME.match(text[m.end():]):
            at = round(_H3_SECONDS * (n - 1) / max(n, shots), 1)
            out += f"At 00:{at:06.3f}, "
        return out

    out = _SHOT.sub(mark, text).strip()
    return out if out.startswith("[Shot 1]") else f"[Shot 1] {out}"


def h3_layout(scene: str, sound: str, music: str) -> str:
    """The three labelled fields MiniMax H3 reads, a blank line between."""
    score = "N/A" if music.strip(" .").upper() == "N/A" else _sentence(music) or "N/A"
    return (f"{H3_SCENE}: {_sentence(_h3_scene(scene))}\n\n"
            f"{H3_SOUND}: {_sentence(sound) or 'The natural sounds of the scene.'}\n\n"
            f"{H3_MUSIC}: {score}")


def fields_apart(text: str) -> str:
    """A written template that carries H3's labels with the fields on their
    own paragraphs again: every answer is read as one line. Other text
    comes back as it is."""
    if not (re.search(rf"\b{H3_SCENE}\s*:", text or "", re.I)
            and re.search(rf"\b{H3_SOUND}\s*:", text, re.I)):
        return text
    return h3_layout(*split_fields(text))


def _fit(text: str, show: set[str]) -> str:
    for var in reads(text):
        if var not in show:
            text = without(text, var)
    return text


def quoted_reads(template: dict[str, Any]) -> set[str]:
    """The variables read as spoken or written words (``<d>…</d>``, "…")."""
    out: set[str] = set()
    for field in ("text", "sound"):
        for m in re.finditer(r"<d>(.*?)</d>|[\"“]([^\"”]*)[\"”]", template.get(field) or ""):
            out |= set(reads(m.group(1) or m.group(2) or ""))
    return out


def shows(raw: dict[str, Any], name: str, var: str) -> bool:
    """Whether the planner's text needs the slot to show although it called
    it internal: read as spoken or written words, as what the camera does,
    or in the sound."""
    read = rf"\$(?:{re.escape(name)}|{re.escape(var)})(?!\w)"
    text, sound = str(raw.get("text") or ""), str(raw.get("sound") or "")
    return bool(re.search(rf"\bcamera\s+{read}|(?:<d>|[\"“])[^\"”<]*{read}[^\"”<]*(?:</d>|[\"”])",
                          text, re.I) or re.search(read, sound, re.I))


def read_before(template: dict[str, Any], var: str) -> str:
    """The variable read right before ``$var`` in its sentence, or ""."""
    got = reads(usage(template, var))
    return got[got.index(var) - 1] if var in got and got.index(var) else ""


def no_echo(text: str, names: dict[str, str]) -> str:
    """``text`` without a slot's own word straight after its read
    ("$cafe_style cafe", "$light light")."""
    def cut(m: re.Match[str]) -> str:
        own = {w for w in re.split(r"[\s_]+", names.get(m.group(1), "").lower()) if len(w) > 2}
        return f"${m.group(1)}" if m.group(2).lower() in own else m.group(0)

    return re.sub(r"\$([A-Za-z_]\w*)\s+([A-Za-z]+)\b", cut, text)


def alone(template: dict[str, Any], var: str) -> str:
    """The sentence that only makes sense with ``$var`` ("In one hand they
    carry $accessory."), or "": one that reads nothing else and doesn't
    already set the pick apart by a comma."""
    said = usage({"text": template.get("text")}, var)
    if not said or reads(said) != [var] or "<d>" in said or _SHOT.search(said) \
            or re.search(r"[\"“]", said) or re.fullmatch(r"\$\w+[.!?]?", said) \
            or re.search(r",\s*\$" + re.escape(var) + r"\s*[.!?]?$", said) or len(said) >= 300:
        return ""
    return said


def _no_double(before: str, value: str) -> str:
    """``value`` without the words the sentence already has right before it
    ("A single continuous" + "single continuous shot")."""
    said, own = before.lower().split(), value.split()
    for n in range(min(len(said), len(own) - 1, 4), 0, -1):
        if said[-n:] == [w.lower() for w in own[:n]]:
            return " ".join(own[n:])
    return value


def fit_option(value: str, template: dict[str, Any], var: str, *, loose: bool = False) -> str:
    """One option as its gap needs it: no full stop inside a sentence, a
    capital where it opens one, no doubled preposition or subject. A
    ``loose`` pick takes its whole sentence along (``alone``), so nothing
    is left standing when it comes out empty."""
    said = usage(template, var)
    if not said or not value.strip():
        return value
    whole = alone(template, var) if loose else ""
    if whole:
        head, _, end = whole.partition(f"${var}")
        if value.startswith(head.strip() or "\0") and value.endswith(end.strip()):
            return value  # a kept option already has it
    if not value.startswith("@{"):
        value = value.strip().lstrip(",;. ")
        if not re.search(r"\b\w\.$|\.\.\.$", value):
            value = value.rstrip(". ")
        before = said[:said.index(f"${var}")].rstrip()
        if (last := re.search(r"\b(\w+)$", before)) and _PLACE_WORD.search(before):
            value = re.sub(rf"^{re.escape(last.group(1))}\s+", "", value, flags=re.I)
        if _CAMERA_LEAD.search(before):
            value = re.sub(r"^the camera\s+", "", value, flags=re.I)
        value = _no_double(before, value)
        kind = gap(template, var)
        if kind.endswith("capital letter") and not whole:
            value = value[:1].upper() + value[1:]
        elif kind.startswith("a verb phrase"):
            value = value[:1].lower() + value[1:]  # "The musician Lays down"
    return whole.replace(f"${var}", value) if whole else value


def missing(template: dict[str, Any], order: list[str]) -> list[str]:
    """The variables of ``order`` no sentence reads (``body`` adds them at
    the end)."""
    if not reads(template.get("text") or ""):
        return []
    said = set(reads(" ".join(template.get(k) or "" for k in
                              ("lead", "text", "tail", "sound", "music"))))
    return [v for v in order if v not in said]


def body(template: dict[str, Any], order: list[str], families: list[str],
         loose: set[str] | None = None, whole: set[str] | None = None) -> str:
    """The template string of a prose pack, or "" when the planner wrote no
    sentences (the picks are then joined by commas as before). ``order``:
    the variables the prompt shows; one the sentences lack is added at the
    end of the scene, and a read of anything else is taken out. ``loose``:
    the picks that can come out empty; ``whole``: the ones whose options
    carry their sentence (``fit_option``), so only the read stays."""
    lead, tail = template.get("lead") or "", template.get("tail") or ""
    show = set(order) | set(reads(f"{lead} {tail}"))
    scene, sound, music = (_fit(template.get(k) or "", show) for k in ("text", "sound", "music"))
    if not reads(scene):
        return ""
    for var in sorted(whole or set()):
        if said_alone := alone({"text": scene}, var):
            scene = scene.replace(said_alone, f"${var}", 1)
    scene = " ".join(x for x in (_sentence(lead) if lead else "", _sentence(scene),
                                 _sentence(tail) if tail else "") if x)
    for var in sorted(((loose or set()) - (whole or set())) & set(reads(scene))):
        scene = _own_chunk(scene, var)
    said = set(reads(f"{scene} {sound} {music}"))
    missing = [v for v in order if v not in said]
    if missing:
        scene = f"{scene} {', '.join(f'${v}' for v in missing)}."
    if families and set(families) == {"minimax_h3"}:
        return h3_layout(scene, sound, music)
    extra = [x for x in (sound, music) if x and x.strip(" .").upper() != "N/A"]
    return " ".join([scene, *(_sentence(x) for x in extra)])


def _own_chunk(text: str, var: str) -> str:
    """``$var`` as a comma part of its own, so nothing is left hanging when
    it comes out empty ("wears $coat and $hat." → "wears $coat, $hat.")."""
    read = r"\$" + re.escape(var) + r"(?!\w)(?!\.\w)"
    if re.search(r",\s*" + read + r"\s*(?=[,.])", text):
        return text
    return re.sub(r"\s*\b(?:and|with|wearing|or)\s+" + read + r"\s*(?=[,.])", f", ${var}", text,
                  flags=re.I)


_PLACE_WORD = re.compile(r"\b(?:in|on|at|inside|outside|across|along|through|past|near|under|"
                         r"beside|behind|over|into|onto|around|from|toward|towards|between|"
                         r"against|beneath)\s*$", re.I)
_CAMERA_LEAD = re.compile(r"\bcamera\s*$", re.I)


def gap(template: dict[str, Any], var: str) -> str:
    """What kind of words ``$var`` stands for where the prompt reads it, as
    the slot call is told: a pick's grammar is decided by the words before
    it, and the model writing the options guessed it wrong on every video
    pack (Qwen 4, 2026-12-22: "where a reef shark glides between corals is
    active")."""
    for field in ("text", "sound", "music"):
        text = template.get(field) or ""
        m = re.search(r"\$" + re.escape(var) + r"(?!\w)", text)
        if m:
            break
    else:
        return "a short phrase"
    before, after = text[:m.start()].rstrip(), text[m.end():].lstrip()
    if not before or re.search(r"(?:[.!?]|\[Shot \d+\])[\"”)]*$", before):
        if not after or after[0] in ".!?" or re.match(r"(?:,|while|as|until|and)\b|,", after):
            return ("a whole sentence with its own subject and a verb in the present tense, "
                    "starting with a capital letter")
        return "a noun phrase that opens the sentence, starting with a capital letter"
    if re.search(r"<d>(?:\s*\[\w+\])?\s*$|[\"“]$", before):
        return ("the very words that are said or written there, as they come out of the mouth "
                "or stand on the page (like \"Oat milk, like always?\" or \"CAIRO\"), never a "
                "description of them (not \"a warm greeting\")")
    if _CAMERA_LEAD.search(before):
        return ("what the camera does, a verb phrase in the present tense that goes on from "
                "\"the camera\" (like \"slowly pushes in\"), naming no place or subject")
    if re.search(r"\$\w+$", before):
        return ("a verb phrase in the present tense that goes on from its subject (like \"turns "
                "once and lifts both arms\")")
    if re.search(r"(?:\b(?:as|while|when|plays,)|;)$", before, re.I):
        return ("a clause with its own subject and a verb in the present tense, starting with "
                "a small letter")
    if _PLACE_WORD.search(before):
        word = before.split()[-1]
        return (f"a noun phrase that goes after \"{word}\", with its own a / an / the (like "
                f"\"{word} a narrow side street\", without the \"{word}\"), no verb phrase, small "
                "first letter")
    return ("a noun phrase with its own a / an / the where it needs one, no full clause, small "
            "first letter")


def usage(template: dict[str, Any], var: str) -> str:
    """The sentence of the prompt that reads ``$var``, with the pick as a
    gap: what its options have to fit into. "" when no sentence does."""
    for field in ("text", "sound", "music"):
        for part in _SENTENCES.split(template.get(field) or ""):
            if var in reads(part):
                return part.strip()[:300]
    return ""

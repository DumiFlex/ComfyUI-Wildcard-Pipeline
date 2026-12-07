"""Slider resolution for WP_Slider — pure logic, no ComfyUI imports.

The node's widget stores one JSON value (``SlidersConfig``):

``{"version": 1, "rows": [...]}``

Each row is a label (``{"id", "kind": "label", "name", "color", "collapsed"}``)
or a slider::

    {"id": "1a2b3c4d", "kind": "slider", "name": "Camera distance",
     "var": "shot", "value": 0.45, "min": 0, "max": 1, "step": 0.05,
     "decimals": 2, "mode": "words", "text": "", "negative": "",
     "words": [{"upto": 0.3, "word": "close-up"},
               {"upto": 0.7, "word": "medium shot"},
               {"word": "wide shot", "negative": "cropped"}],
     "pin": true, "out": 1, "style": "row", "internal": true}

What the variable holds (``mode``):

* ``number`` (default): the number as text, with ``decimals`` places
  (``"0.45"``, ``"28"``).
* ``text``: ``text``, which the node resolves, so it may read ``$vars`` and
  its own ``$name.num`` (``"(intricate details:$detail.num)"``).
* ``words``: the word of the first range whose ``upto`` is at least the
  value (a range without ``upto`` catches the rest; past every ``upto`` the
  last word wins). A ``text`` holding ``{word}`` wraps it: ``"{word}
  clothes"`` writes ``"green clothes"`` (the node resolves it like ``text``).

``lock`` (stored only as ``true``) stops the value moving on the canvas,
and ``controls`` mute or bypass other nodes while the value sits in a level;
both are frontend only and the engine reads nothing from them.

``frames`` (optional): inside a Context Loop, ``{"<0-based frame>":
number}`` gives a frame its own value (:func:`at_frame`); other frames use
``value``. Levels and pad zones that mute / bypass are graph-wide and
follow ``value``.

``$name.num`` reads the number whatever the variable holds, from the
cross-node table :data:`NUMS_KEY` (like ``$name.bool`` for WP Toggles).

A slider's negative is its own ``negative``; in ``words`` mode the matched
word's ``negative`` is added to it, where the slider's says ``{neg}``, else
after it (``"blurry, {neg}"`` / ``"blurry"`` + ``"red"`` both give ``"blurry,
red"``). A ``text`` row (and a ``{word}`` text) also carries the negatives of
the variables it reads; the node files those (``slider_node.py``).

``internal`` (stored only as ``true``) keeps the variable out of the
Assembler's "every variable" listing, as WP Toggles' default does.

A pinned slider (``pin``) also has a number output; ``out`` is its output
slot (1-based, slot 0 is the context). The output is an INT when
``decimals`` is 0, else a FLOAT.

WP Slider 2D / 3D zones (``pad.zones``): boxes on the pad, each a range per
axis (``{"from", "to"}``, inclusive, an open end reaches the axis's end).
Their mute / bypass is frontend only. With ``pad.zone_var`` set, a zone's
``word`` (and ``negative``) also goes into that variable while the point is
in it: the first zone in order wins, else ``pad.zone_else``. The pad's run
config carries it as a text row between the axes and the template
(:func:`axes_and_phrase`), whose number is the zone's place (1-based, 0
elsewhere), so the template can read ``$pad_zone``.

Mirrored in TS at ``src/extension/sliders.ts`` via the shared
``tests/fixtures/sliders-corpus.json``. Keep the two in step.
"""
from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass, field
from decimal import ROUND_HALF_UP, Decimal
from typing import Any

#: Number outputs the node declares. Never lower it: a saved workflow may
#: link any slot up to it, and validation indexes RETURN_TYPES by slot.
MAX_OUTPUTS = 16
MODES = ("number", "text", "words")
#: In ``words`` mode, where the picked word goes in the row's ``text``.
WORD_SLOT = "{word}"
#: In ``words`` mode, where the picked word's negative goes in the slider's.
NEG_SLOT = "{neg}"
STYLES = ("row", "bar", "fader")
MAX_DECIMALS = 6

VAR_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9_]*$")

#: Cross-node internal: every slider variable's number as text, what
#: `$name.num` reads (a slider in text / words mode writes text, not the
#: number).
NUMS_KEY = "__wp_slider_nums__"


@dataclass
class Word:
    word: str
    upto: float | None = None
    negative: str = ""


@dataclass
class Slider:
    id: str
    name: str
    var: str
    value: float = 0.0
    min: float = 0.0
    max: float = 1.0
    step: float = 0.01
    decimals: int = 2
    mode: str = "number"
    text: str = ""
    negative: str = ""
    words: list[Word] = field(default_factory=list)
    pin: bool = False
    out: int = 0
    internal: bool = False
    #: ``"int"`` / ``"float"`` picks the output's type; empty follows the
    #: decimals (INT at 0, else FLOAT).
    out_type: str = ""
    #: Inside a Context Loop: 0-based frame index → the value on that frame
    #: (:func:`at_frame`); frames not listed use ``value``.
    frames: dict[int, float] = field(default_factory=dict)

    @property
    def is_int(self) -> bool:
        return self.decimals == 0

    @property
    def outputs_int(self) -> bool:
        return self.out_type == "int" or (self.out_type != "float" and self.is_int)


@dataclass
class Zone:
    word: str = ""
    negative: str = ""
    #: Axis (``x`` / ``y`` / ``z``) → ``(from, to)``, ``None`` for an open end.
    ranges: dict[str, tuple[float | None, float | None]] = field(default_factory=dict)


@dataclass
class ZoneWords:
    """What a pad's zones write (``pad.zone_var`` and friends)."""
    var: str
    zones: list[Zone] = field(default_factory=list)
    otherwise: str = ""
    otherwise_negative: str = ""
    internal: bool = False


@dataclass
class Config:
    sliders: list[Slider] = field(default_factory=list)
    zone_words: ZoneWords | None = None


def _str(v: Any) -> str:
    return v.strip() if isinstance(v, str) else ""


def _num(v: Any, default: float) -> float:
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return default
    f = float(v)
    return f if math.isfinite(f) else default


def _frames(raw: Any) -> dict[int, float]:
    """``{"2": 0.5}`` → ``{2: 0.5}``; keys that aren't frame indexes and
    values that aren't finite numbers are dropped."""
    out: dict[int, float] = {}
    if not isinstance(raw, dict):
        return out
    for k, v in raw.items():
        if not (isinstance(k, str) and k.isdigit()):
            continue
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
            continue
        out[int(k)] = float(v)
    return out


def at_frame(cfg: Config, index: int) -> Config:
    """``cfg`` as Context Loop frame ``index`` (0-based) sees it: each
    slider with a value of its own on that frame takes it. Run it before
    :func:`axes_and_phrase`, so a pad's zone follows the frame's point."""
    if not any(index in s.frames for s in cfg.sliders):
        return cfg
    rows = [
        Slider(**{**s.__dict__, "value": s.frames[index]}) if index in s.frames else s
        for s in cfg.sliders
    ]
    return Config(sliders=rows, zone_words=cfg.zone_words)


def loop_index(internals: Any) -> int:
    """The Context Loop frame this run is (0 without a Loop)."""
    index = internals.get("__wp_loop_index__", 0) if isinstance(internals, dict) else 0
    if not isinstance(index, int) or isinstance(index, bool) or index < 0:
        return 0
    return index


def _words(raw: Any) -> list[Word]:
    out: list[Word] = []
    for w in raw if isinstance(raw, list) else []:
        if not isinstance(w, dict):
            continue
        upto = w.get("upto")
        word = w.get("word")
        neg = w.get("negative")
        has_upto = isinstance(upto, (int, float)) and not isinstance(upto, bool)
        out.append(Word(
            word=word if isinstance(word, str) else "",
            upto=_num(upto, 0.0) if has_upto else None,
            negative=neg.strip() if isinstance(neg, str) else "",
        ))
    return out


def parse_config(raw: Any) -> Config:
    """Widget JSON (string or dict) → :class:`Config`. Anything broken is
    dropped quietly; an unreadable value is an empty node."""
    data = raw
    if isinstance(raw, str):
        try:
            data = json.loads(raw) if raw.strip() else {}
        except ValueError:
            data = {}
    if not isinstance(data, dict):
        data = {}
    sliders: list[Slider] = []
    rows = data.get("rows")
    for row in rows if isinstance(rows, list) else []:
        if not isinstance(row, dict) or row.get("kind", "slider") != "slider":
            continue
        sid = _str(row.get("id"))
        if not sid:
            continue
        lo = _num(row.get("min"), 0.0)
        hi = _num(row.get("max"), 1.0)
        dec = row.get("decimals")
        decimals = dec if isinstance(dec, int) and not isinstance(dec, bool) else 2
        decimals = max(0, min(MAX_DECIMALS, decimals))
        mode = row.get("mode")
        out = row.get("out")
        text = row.get("text")
        negative = row.get("negative")
        step = _num(row.get("step"), 0.01)
        out_type = row.get("out_type")
        sliders.append(Slider(
            id=sid,
            name=_str(row.get("name")) or sid,
            var=_str(row.get("var")),
            value=_num(row.get("value"), lo),
            min=lo,
            max=hi,
            step=step if step > 0 else 0.01,
            decimals=decimals,
            mode=mode if isinstance(mode, str) and mode in MODES else "number",
            text=text if isinstance(text, str) else "",
            negative=negative.strip() if isinstance(negative, str) else "",
            words=_words(row.get("words")),
            pin=row.get("pin") is True,
            out=out if isinstance(out, int) and not isinstance(out, bool) else 0,
            internal=row.get("internal") is True,
            out_type=out_type if out_type in ("int", "float") else "",
            frames=_frames(row.get("frames")),
        ))
    return Config(sliders=sliders, zone_words=_zone_words(data.get("pad")))


#: Most zones a pad keeps (``MAX_PAD_ZONES`` in TS).
MAX_PAD_ZONES = 8
ZONE_AXES = ("x", "y", "z")


def _end(v: Any) -> float | None:
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        return None
    return float(v)


def _zone_words(pad: Any) -> ZoneWords | None:
    if not isinstance(pad, dict):
        return None
    var = _str(pad.get("zone_var"))
    if not var:
        return None
    zones: list[Zone] = []
    raw = pad.get("zones")
    for z in raw if isinstance(raw, list) else []:
        if len(zones) >= MAX_PAD_ZONES:
            break
        if not isinstance(z, dict):
            continue
        ranges: dict[str, tuple[float | None, float | None]] = {}
        for a in ZONE_AXES:
            r = z.get(a)
            if not isinstance(r, dict):
                continue
            lo, hi = _end(r.get("from")), _end(r.get("to"))
            if lo is not None and hi is not None and lo > hi:
                lo, hi = hi, lo
            if lo is not None or hi is not None:
                ranges[a] = (lo, hi)
        zones.append(Zone(
            word=_str(z.get("word")), negative=_str(z.get("negative")), ranges=ranges,
        ))
    return ZoneWords(
        var=var,
        zones=zones,
        otherwise=_str(pad.get("zone_else")),
        otherwise_negative=_str(pad.get("zone_else_negative")),
        internal=pad.get("zone_internal") is True,
    )


def zone_index(zw: ZoneWords, axes: list[Slider]) -> int:
    """The first zone the point is in (0-based), or -1. Each axis the zone
    names must be in its range; the values are read rounded, as written."""
    vals = [number(s) for s in axes]
    for i, z in enumerate(zw.zones):
        inside = True
        for a, v in zip(ZONE_AXES, vals, strict=False):
            lo, hi = z.ranges.get(a, (None, None))
            if (lo is not None and v < lo) or (hi is not None and v > hi):
                inside = False
                break
        if inside:
            return i
    return -1


def zone_row(cfg: Config, axes: list[Slider]) -> Slider | None:
    """The pad's zone variable as a text row (see the module doc)."""
    zw = cfg.zone_words
    if zw is None:
        return None
    i = zone_index(zw, axes)
    zone = zw.zones[i] if i >= 0 else None
    return Slider(
        id="zonevar0",
        name="Zone",
        var=zw.var,
        value=float(i + 1),
        min=0.0,
        max=float(max(1, len(zw.zones))),
        step=1.0,
        decimals=0,
        mode="text",
        text=zone.word if zone else zw.otherwise,
        negative=zone.negative if zone else zw.otherwise_negative,
        internal=zw.internal,
    )


def fmt(s: Slider) -> str:
    """The number as the variable writes it: fixed ``decimals`` places,
    rounded half away from zero on the exact binary value, which is what JS
    ``Number.toFixed`` does (the canvas preview must match)."""
    q = Decimal(1).scaleb(-s.decimals)
    out = str(Decimal(s.value).quantize(q, rounding=ROUND_HALF_UP))
    # No "-0" / "-0.00": a value that rounds to zero is plain zero.
    return out[1:] if out.startswith("-") and Decimal(out) == 0 else out


def number(s: Slider) -> int | float:
    """The slider's value rounded to its decimals (an int at 0 decimals)."""
    text = fmt(s)
    return int(text) if s.is_int else float(text)


def output_number(s: Slider) -> int | float:
    """What the slider's output sends: a whole number (rounded half away from
    zero, like ``toFixed(0)``) when it outputs an INT, else the number at its
    decimals as a float."""
    if s.outputs_int:
        return int(Decimal(s.value).quantize(Decimal(1), rounding=ROUND_HALF_UP))
    return float(fmt(s))


def word_for(s: Slider) -> Word | None:
    """``words`` mode: the range the value falls in (see the module doc)."""
    if not s.words:
        return None
    v = number(s)
    for w in s.words:
        if w.upto is None or v <= w.upto:
            return w
    return s.words[-1]


def _usable(s: Slider) -> bool:
    return bool(s.var) and bool(VAR_RE.match(s.var))


def _writes(s: Slider) -> bool:
    """Whether the row writes its variable at all."""
    return _usable(s)


def word_text(s: Slider) -> str:
    """``words`` mode: what the variable holds, the picked word set into
    ``text`` where it says ``{word}`` (the word alone otherwise)."""
    w = word_for(s)
    word = w.word if w else fmt(s)
    return s.text.replace(WORD_SLOT, word) if WORD_SLOT in s.text else word


def resolve(cfg: Config) -> dict[str, str]:
    """Variable → what it holds, in row order (``text`` unresolved; the node
    resolves it). A later row with the same variable wins."""
    values: dict[str, str] = {}
    for s in cfg.sliders:
        if not _writes(s):
            continue
        if s.mode == "text":
            values[s.var] = s.text
        elif s.mode == "words":
            values[s.var] = word_text(s)
        else:
            values[s.var] = fmt(s)
    return values


def axes_and_phrase(cfg: Config, axes: int) -> Config:
    """WP Slider 2D / 3D: the first ``axes`` rows, the zone variable's row
    when the pad writes one, then the first later row in ``text`` mode (the
    pad's template; ``padRunConfig`` in TS)."""
    head = cfg.sliders[:axes]
    phrase = next((s for s in cfg.sliders[axes:] if s.mode == "text"), None)
    zone = zone_row(cfg, head)
    return Config(sliders=[*head, *([zone] if zone else []), *([phrase] if phrase else [])])


def nums(cfg: Config) -> dict[str, str]:
    """Each slider variable's number as text (`$name.num`); a later row wins."""
    return {s.var: fmt(s) for s in cfg.sliders if _writes(s)}


def _tidy(text: str) -> str:
    """Drop the empty pieces a missing word negative leaves (``"a, , b"``)."""
    return re.sub(r"(?:\s*,){2,}\s*", ", ", text).strip().strip(",").strip()


def own_negative(s: Slider) -> str:
    """The slider's negative now: its own, with the matched word's (in
    ``words`` mode) set in at ``{neg}``, else added after it."""
    word = ""
    if s.mode == "words":
        w = word_for(s)
        word = w.negative.strip() if w is not None else ""
    return add_negative(s.negative, word)


def add_negative(own: str, extra: str) -> str:
    """``extra`` set into ``own`` at ``{neg}``, else added after it."""
    extra = extra.strip()
    if NEG_SLOT in own:
        return _tidy(own.replace(NEG_SLOT, extra))
    own = own.strip()
    return _tidy(f"{own}, {extra}" if own and extra else own or extra)


def own_negatives(cfg: Config) -> dict[str, str]:
    """Slider variable → its negative (see the module doc), left out when
    empty. A later row writing the same variable decides."""
    out: dict[str, str] = {}
    for s in cfg.sliders:
        if not _writes(s):
            continue
        text = own_negative(s)
        if text.strip():
            out[s.var] = text.strip()
        else:
            out.pop(s.var, None)
    return out


def internal_vars(cfg: Config) -> set[str]:
    """Variables marked ``internal`` (the last row writing one decides)."""
    flags: dict[str, bool] = {}
    for s in cfg.sliders:
        if _usable(s):
            flags[s.var] = s.internal
    return {k for k, v in flags.items() if v}


def problems(cfg: Config) -> list[str]:
    """What the node warns about: bad or repeated variable names, an empty
    range. The canvas shows the same in the widget."""
    out: list[str] = []
    seen: dict[str, str] = {}
    for s in cfg.sliders:
        if s.max <= s.min:
            out.append(f'"{s.name}" has a max that is not above its min')
        if not s.var:
            continue
        if not VAR_RE.match(s.var):
            out.append(f'"{s.name}" has a variable name that can\'t be used: {s.var}')
            continue
        if s.var in seen:
            out.append(f'"{s.name}" and "{seen[s.var]}" both write ${s.var}; the lower one wins')
        else:
            seen[s.var] = s.name
    return out


def output_slots(cfg: Config) -> list[Slider]:
    """Pinned sliders in output order (slot 1, 2, …). Uses each row's ``out``
    when those are 1..N with no gaps or repeats, else row order."""
    pinned = [s for s in cfg.sliders if s.pin][:MAX_OUTPUTS]
    outs = sorted(s.out for s in pinned)
    if outs == list(range(1, len(pinned) + 1)):
        return sorted(pinned, key=lambda s: s.out)
    return pinned


def output_values(cfg: Config) -> list[int | float]:
    """The 16 number outputs: pinned sliders first, then ``0`` padding."""
    vals: list[int | float] = [output_number(s) for s in output_slots(cfg)]
    return vals + [0] * (MAX_OUTPUTS - len(vals))


def lookup_num(table: Any, own: Any, name: str) -> str | None:
    """`$name.num`: the slider table's number, else the variable's own value
    when it already is a number, else None."""
    got = table.get(name) if isinstance(table, dict) else None
    if isinstance(got, str) and got:
        return got
    if isinstance(own, str):
        text = own.strip()
        try:
            float(text)
        except ValueError:
            return None
        return text if text and math.isfinite(float(text)) else None
    return None

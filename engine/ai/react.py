"""Reactions: an emoji on the user's message instead of a reply.

The ways in:

- `quick(text)`: a message that is only thanks or praise ("thanks!",
  "perfect, ty", "👍") gets a reaction and never reaches the model, the way
  a rule-based bot answers a thank-you intent without a model call. The
  server stores it as an ``aside`` log entry that `chatlog.render` skips, so
  the model's prefix (and the prompt cache) stays the same.
- `opening(text)`: a message that opens with thanks or praise and then asks
  for more ("perfect, now add boots") gets its reaction as soon as it is
  sent, before the model answers. So does one with a clear mood (`mood`):
  a laugh, excitement, something they love.
- `bigger(text)`: a request that takes a while (several items, a pack, a
  long brief). The server puts 👀 on it while it works; the emoji is never
  stored and leaves once the answer is there.
- the `react` tool: the model puts one emoji on the user's message, with or
  without a reply. It shows as soon as the tool runs.

"yes", "ok", "sure", "do it" never count: they answer a question.
"""
from __future__ import annotations

import re

from . import plan_items
from .tools import message_kind

#: What the model (and the quick path) may react with.
REACTIONS = ("👍", "❤️", "🎉", "😄", "🙏", "👀")
MAX_CHARS = 60

_THANKS = re.compile(
    r"(?:thanks?|thank you|thankyou|thx|thnx|ty|tysm|tyvm|cheers|much appreciated|"
    r"appreciate it|appreciated)"
    r"(?: (?:so|very) much| a lot| a ton| again| man| mate| buddy| claude)?")
_PRAISE = re.compile(
    r"(?:(?:that'?s |this is |it'?s |looks |works )?"
    r"(?:perfect|awesome|great|amazing|brilliant|excellent|wonderful|fantastic|"
    r"beautiful|lovely|nice|cool|sweet|neat|superb|incredible|exactly what i wanted)"
    r"(?: work| job| stuff| one)?|"
    r"(?:i )?love (?:it|this|that)|good job|well done|nailed it|you'?re the best|"
    r"(?:that )?works(?: now)?(?: perfectly| great)?)")
#: Emoji a whole message may be made of, and what each gets back.
_EMOJI = {
    "👍": "👍", "👌": "👍", "💯": "🎉", "🔥": "🎉", "🎉": "🎉", "🥳": "🎉",
    "❤": "❤️", "❤️": "❤️", "♥": "❤️", "♥️": "❤️", "🥰": "❤️", "😍": "❤️", "💜": "❤️",
    "💙": "❤️", "🧡": "❤️", "💚": "❤️", "🙏": "🙏", "😄": "😄", "😊": "😄",
    "😁": "😄", "😀": "😄", "🙂": "😄", "😂": "😄",
}
_INTENS = re.compile(r"^(?:oh |wow |omg |ok(?:ay)? |so |really |very |super |just )+")


def _part_kind(part: str) -> str:
    part = _INTENS.sub("", part.strip())
    if not part:
        return ""
    if _THANKS.fullmatch(part):
        return "thanks"
    if _PRAISE.fullmatch(part):
        return "praise"
    # "perfect thanks", "great job thank you"
    for m in _PRAISE.finditer(part):
        if m.start() == 0 and _THANKS.fullmatch(part[m.end():].strip()):
            return "thanks"
    return "other"


def quick(text: str) -> str:
    """The reaction for a message that is only thanks or praise, else ""."""
    t = (text or "").strip()
    if not t or len(t) > MAX_CHARS or "?" in t:
        return ""
    emoji = [ch for ch in _EMOJI if ch in t]
    words = t
    for ch in sorted(_EMOJI, key=len, reverse=True):
        words = words.replace(ch, " ")
    words = re.sub(r"[️‍]", "", words).lower()
    words = re.sub(r"[!.~,:;)(\-]+", ",", words)
    parts = [p for p in (x.strip() for x in words.split(",")) if p]
    if not parts:
        if not emoji:
            return ""
        return _EMOJI[emoji[0]]
    kinds = {_part_kind(p) for p in parts} - {""}
    if not kinds or "other" in kinds:
        return ""
    if emoji:
        return _EMOJI[emoji[0]]
    return "❤️" if "thanks" in kinds else "🎉"


_TURN = re.compile(r"^(?:but|however|except|although|though|yet|still|not)\b")


#: Something is wrong: no cheerful emoji on it, whatever else it says.
_TROUBLE = re.compile(
    r"\b(?:broken?|breaks|bugs?|errors?|wrong|fail(?:s|ed|ing)?|crash\w*|hate|ugh|annoy\w*|"
    r"stuck|worse|sad(?:ly)?|frustrat\w*|confus\w*|(?:does|did|is|do|was|ca|wo)n['’]?t work\w*|"
    r"not work\w*|(?:is|are|was)n['’]?t)\b", re.I)
_LAUGH = r"(?:(?:ha){2,}h?|(?:he){2,}|lo+l|lmao+|rofl)"
_MOODS = (
    ("😄", re.compile(rf"^{_LAUGH}\b|\b{_LAUGH}[\s.!)]*$|[😂🤣😆😹]\s*$", re.I)),
    ("🎉", re.compile(
        r"^(?:omg|yay+|woo+(?:hoo+)?|hooray|yes{3,}|wow)\b"
        r"|\b(?:i )?(?:can['’]?t|cannot) wait (?:to|for|until|till)\b"
        r"|\b(?:i['’]?m|i am) (?:so |really |super |very )*(?:excited|hyped|stoked)\b"
        r"|\bfinally (?:works?|working|renders?|got|done|finished|made)\b"
        r"|[🎉🥳🤩🔥]\ufe0f?\s*$", re.I)),
    ("❤️", re.compile(
        r"\b(?:i|we) (?:really |absolutely |just |so )*love "
        r"(?:it|this|that|these|those|how|what|the way|your)\b"
        r"|[❤😍🥰]\ufe0f?\s*$", re.I)),
)
#: Past this a message is a brief or a pasted prompt, not a mood.
MOOD_CHARS = 400


def mood(text: str) -> str:
    """The reaction for a message with a clear mood ("haha make them all
    pirates", "I can't wait to try this, add boots"), else "". A message
    about a problem gets none, nor one whose emoji is what it asks for
    ("use 🔥 as the icon")."""
    t = (text or "").strip()
    if not t or len(t) > MOOD_CHARS or _TROUBLE.search(t) \
            or re.search(r"\b(?:icons?|emojis?)\b", t, re.I):
        return ""
    return next((emoji for emoji, rx in _MOODS if rx.search(t)), "")


#: A brief this long takes the model a while whatever it asks for.
LONG_CHARS = 160
PACK_ASK = re.compile(r"\b(?:plan|make|build|create|design|set up|start)\b[^.?!\n]{0,40}"
                      r"\bpacks?\b", re.I)
_ALL = re.compile(r"\b(?:all (?:of )?(?:my|the|these|those)|every(?: single)?|each of (?:my|the)|"
                  r"(?:my|the) (?:whole|entire)) (?:\w+ ){0,2}?"
                  r"(?:wildcards?|items?|bundles?|constraints?|derivations?|combines?|templates?|"
                  r"library|categor(?:y|ies))\b", re.I)


def bigger(text: str) -> bool:
    """Whether a message asks for work that takes a while: several items, a
    pack, a change across the library or a long brief. Questions and small
    edits aren't."""
    t = (text or "").strip()
    if not t or message_kind(t) == "question":
        return False
    return (len(t) >= LONG_CHARS or bool(PACK_ASK.search(t)) or bool(_ALL.search(t))
            or plan_items.multi_ask(t) >= 2)


def opening(text: str) -> str:
    """The reaction for a message whose first part is thanks or praise and
    which goes on to ask for more ("thanks! can you add boots too"), or one
    with a clear `mood`, else "". "great, but it's broken" doesn't count."""
    t = (text or "").strip()
    return _opening_thanks(t) or ("" if quick(t) else mood(t))


def _opening_thanks(t: str) -> str:
    m = re.match(r"([^,.!;:\n]{1,40})[,.!;:\n]+\s*(.+)", t, re.S)
    if not m or quick(t):
        return ""
    head, rest = m.group(1), m.group(2).strip().lower()
    if not rest or _TURN.match(rest):
        return ""
    return quick(head)


def clean(emoji: object) -> str:
    """`emoji` when it is one of REACTIONS (variation selector optional), else ""."""
    if not isinstance(emoji, str):
        return ""
    e = emoji.strip()
    for r in REACTIONS:
        if e == r or e == r.replace("️", ""):
            return r
    return ""

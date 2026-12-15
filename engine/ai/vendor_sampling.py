"""Sampling the model's makers recommend, per model family.

The assistant's own temperatures are low (0.15 to 0.4) for steady JSON,
but Qwen's model cards say never to sample greedily or near it with
thinking on (it repeats and loops) and give 0.6 / 0.95 / 20 / 0 thinking,
0.7 / 0.8 / 20 / 0 without. For a family listed here, a local model's JSON
calls use those numbers instead (setting `vendor_sampling`, on by default;
`scripts/ai_pack_evals.py --vendor-sampling off` compares). Samplers the
user set in Settings › AI assistant › Sampling still win.

Recognised by the model's name, or for llama.cpp the file it loaded
(`/props` `model_path`), since a launcher may serve it under any name.
"""
from __future__ import annotations

import re
from typing import Any

#: name, pattern, with thinking, without (None: the family's own settings
#: are only given for one mode; the other keeps the assistant's).
FAMILIES: tuple[tuple[str, re.Pattern[str], dict[str, Any], dict[str, Any] | None], ...] = (
    # Qwen3 and later (3.5, 3.6, 3.8 …) and QwQ: model cards, "Best Practices".
    ("qwen", re.compile(r"qwen[-_ ]?(?:3|[4-9])|qwq", re.I),
     {"temperature": 0.6, "top_p": 0.95, "top_k": 20, "min_p": 0.0},
     {"temperature": 0.7, "top_p": 0.8, "top_k": 20, "min_p": 0.0}),
    # DeepSeek-R1 and its distills: 0.5-0.7, 0.6 recommended, top_p 0.95.
    ("deepseek-r1", re.compile(r"deepseek[-_ ]?r1|r1[-_ ]distill", re.I),
     {"temperature": 0.6, "top_p": 0.95},
     {"temperature": 0.6, "top_p": 0.95}),
    # Gemma 3 and later: 1.0 / 0.95 / 64.
    ("gemma", re.compile(r"gemma[-_ ]?(?:3|[4-9])", re.I),
     {"temperature": 1.0, "top_p": 0.95, "top_k": 64, "min_p": 0.0},
     {"temperature": 1.0, "top_p": 0.95, "top_k": 64, "min_p": 0.0}),
    # NVIDIA Nemotron reasoning models: 0.6 / 0.95 with reasoning on.
    ("nemotron", re.compile(r"nemotron", re.I),
     {"temperature": 0.6, "top_p": 0.95},
     None),
)


def family(*names: str) -> str | None:
    """The first family any of `names` (model id, file path) belongs to."""
    for name in names:
        for fam, pattern, _think, _plain in FAMILIES:
            if name and pattern.search(name):
                return fam
    return None


def defaults(fam: str | None, *, thinking: bool) -> dict[str, Any]:
    """The family's numbers for this mode, or {} when it gives none."""
    for name, _pattern, think, plain in FAMILIES:
        if name == fam:
            got = think if thinking else plain
            return dict(got) if got else {}
    return {}

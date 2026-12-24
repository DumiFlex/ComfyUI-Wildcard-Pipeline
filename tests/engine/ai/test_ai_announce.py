"""Answers with no call that only announce work (`engine/ai/announce.py`)."""
from __future__ import annotations

import pytest

from engine.ai import announce

SAME = "Two items share the same name. "


@pytest.mark.parametrize("said", [
    SAME + "Let me read both first.\n\n- [[a#Act plan]]\n- [[b#Act plan]]",
    SAME + "Let me read both first.\n\n> Reading Act plan",
    SAME + "Reading both items now...",
    "Reading Act plan…",
    "Let me take a look at both…",
    "Let me open both and compare them.",
    "Let me compare the two.",
    "First, I'll read both, then I'll suggest names.",
    "Let me read both items first. One moment.",
    "Let me read both first! 🔍",
    SAME + "I need to read both before I can pick a name.",
    "Next step: read both items and pick a name.",
    'Let me read both.\n```json\n{"tool": "read", "args": {"id": "a"}}\n```',
    "One second.\n<tool_call>read(a)</tool_call>",
])
def test_a_look_up_only_announced(said):
    assert announce.announced(said, worked=False) == "look"


@pytest.mark.parametrize("said", [
    SAME + "I'll rename one so they differ.",
    SAME + "I'll give each a distinguishing suffix.",
    "I'm going to update the weights of the first three options.",
    "Let me read both, then I'll rename the shorter one.",
])
@pytest.mark.parametrize("worked", [False, True])
def test_a_change_only_announced(said, worked):
    assert announce.announced(said, worked=worked) == "change"


@pytest.mark.parametrize("said", [
    "",
    "Both hold 5 options. Rename one if you like.",
    "I'd rename the first to Act plan (solo). Want me to propose it?",
    "If you want, I'll rename one.",
    "Once you pick a name, I'll change it.",
    "It rolls again each run. I'll use your names once you tell me.",
    "Reading order matters: the later row wins.",
    "You need to read the docs first.",
    "You can change the weight in the editor.",
    "I'll give you the short version: weights are relative.",
    "Wildcards pick one option per run.\n\n```html\n<b>bold</b>\n```",
])
def test_a_real_answer_is_left_alone(said):
    assert announce.announced(said, worked=False) == ""


def test_a_look_up_that_led_somewhere_is_left_alone():
    # The comparison it announced follows, or its tool already ran.
    assert announce.announced("Let me compare the two. " + "The first is longer. " * 20,
                              worked=False) == ""
    assert announce.announced("Let me compare the two. The first is longer.", worked=True) == ""

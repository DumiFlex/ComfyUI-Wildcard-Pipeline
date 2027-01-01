"""Odd model text must not hang a check: both patterns here took minutes on
a few dozen characters (found by GitHub's code scanning, 2027-01-01). The
slow side runs in its own process, so a pattern that hangs fails the test
instead of the run."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import pytest

from engine.ai.pack.graph import _REGISTER_VALUE
from engine.ai.pack.text_fixes import _ARTICLE_PICK

ROOT = Path(__file__).resolve().parents[3]


@pytest.mark.parametrize("code", [
    "from engine.ai.pack.text_fixes import _ARTICLE_PICK as p; p.search('{' + '| ' * 2000 + '!')",
    "from engine.ai.pack.text_fixes import _ARTICLE_PICK as p; p.search('{' + '| a ' * 2000 + '!')",
    "from engine.ai.pack.graph import _REGISTER_VALUE as p; p.match('noob' * 500 + '!')",
    "from engine.ai.pack.graph import _REGISTER_VALUE as p; p.match('noob ' * 500 + '!')",
])
def test_odd_text_is_read_at_once(code: str) -> None:
    subprocess.run([sys.executable, "-c", code], cwd=ROOT, check=True, timeout=20)


@pytest.mark.parametrize("text", ["{a|b}", "{a|an|the}", "{ a | }", "{|}", "{ | the | }", "{A|B}"])
def test_picks_of_letters_and_articles_are_still_found(text: str) -> None:
    assert _ARTICLE_PICK.fullmatch(text)


@pytest.mark.parametrize("text", ["{red|blue}", "{a}", "{}", "{a|parka}", "{a b|c}"])
def test_real_picks_are_left_alone(text: str) -> None:
    assert not _ARTICLE_PICK.search(text)


@pytest.mark.parametrize("text", ["tags", "danbooru tags", "natural language", "noobai",
                                  "NoobAI tags", "pony noobai style", "sd 1.5 prompts", "sdxl"])
def test_ways_of_writing_are_still_known(text: str) -> None:
    assert _REGISTER_VALUE.match(text)


@pytest.mark.parametrize("text", ["noob saibot", "red", "short hair", "pony tail"])
def test_other_values_are_not_ways_of_writing(text: str) -> None:
    assert not _REGISTER_VALUE.match(text)

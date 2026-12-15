"""Math blocks `{= expression }` (schema v14): evaluator, tokenizer, resolver."""
from __future__ import annotations

import json
import random
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import pytest

from engine.syntax import resolve_text
from engine.syntax.math_expr import (
    MathError,
    evaluate,
    evaluate_text,
    format_number,
    has_math_block,
)
from engine.syntax.tokenize import tokenize_text
from engine.syntax.types import TokenKind

_CORPUS = json.loads(
    (Path(__file__).resolve().parents[1] / "fixtures" / "math-corpus.json").read_text("utf-8"),
)["cases"]


@pytest.mark.parametrize("case", _CORPUS, ids=[c["expr"] or "<empty>" for c in _CORPUS])
def test_corpus(case: dict[str, str]) -> None:
    if "error" in case:
        with pytest.raises(MathError) as exc:
            evaluate_text(case["expr"])
        assert exc.value.code == case["error"]
    else:
        assert evaluate_text(case["expr"]) == case["out"]


def test_format_never_negative_zero() -> None:
    assert format_number(-0.0) == "0"
    assert format_number(-1e-9) == "0"


def test_long_expression_refused() -> None:
    with pytest.raises(MathError) as exc:
        evaluate("1+" * 600 + "1")
    assert exc.value.code == "too_long"


def test_deep_nesting_refused() -> None:
    with pytest.raises(MathError) as exc:
        evaluate("(" * 100 + "1" + ")" * 100)
    assert exc.value.code == "too_deep"


# --- tokenizer ---

def test_tokenize_math_block() -> None:
    toks = tokenize_text("a {= 1 + 2 } b")
    assert [t.kind for t in toks] == [TokenKind.TEXT, TokenKind.MATH, TokenKind.TEXT]
    assert toks[1].meta == {"expr": " 1 + 2 "}
    assert "".join(t.raw for t in toks) == "a {= 1 + 2 } b"


def test_tokenize_math_wins_over_pick() -> None:
    toks = tokenize_text("{= 1 | 2}")
    assert [t.kind for t in toks] == [TokenKind.MATH]


def test_tokenize_math_nests_in_pick_and_pick_in_math() -> None:
    toks = tokenize_text("{red|{= 2*3}}")
    assert [t.kind for t in toks] == [TokenKind.DP_BRACE]
    assert toks[0].meta["branches"] == ["red", "{= 2*3}"]
    toks = tokenize_text("{= {1|2} * 10}")
    assert [t.kind for t in toks] == [TokenKind.MATH]


def test_tokenize_unclosed_math_is_text() -> None:
    toks = tokenize_text("x {= 1 + 2")
    assert all(t.kind == TokenKind.TEXT for t in toks)


def test_tokenize_brace_without_equals_unchanged() -> None:
    assert [t.kind for t in tokenize_text("{word}")] == [TokenKind.TEXT]
    assert [t.kind for t in tokenize_text("{ = 1}")] == [TokenKind.TEXT]


# --- resolver ---

@dataclass
class _Ctx:
    rng: random.Random = field(default_factory=lambda: random.Random(7))
    max_ref_depth: int = 8
    strict: bool = False
    surface: str = "derivation"
    developer_mode: bool = False
    warnings: list[dict[str, Any]] = field(default_factory=list)
    _vars: dict[str, Any] = field(default_factory=dict)

    def get_var(self, name: str) -> Any:
        return self._vars.get(name)

    def get_module(self, uuid: str) -> Any:
        return None


def test_resolve_reads_variables() -> None:
    ctx = _Ctx(_vars={"width": "512", "strength": "7"})
    assert resolve_text("{= $width * 1.5 }px", ctx) == "768px"
    assert resolve_text("(red:{= round($strength / 10, 2)})", ctx) == "(red:0.7)"
    assert ctx.warnings == []


def test_resolve_nested_math_and_pick() -> None:
    ctx = _Ctx(_vars={"n": "2"})
    assert resolve_text("{= {= $n + 1} * 2}", ctx) == "6"
    out = resolve_text("{= {10|20} + 1}", _Ctx())
    assert out in ("11", "21")


def test_resolve_math_inside_pick_branch() -> None:
    ctx = _Ctx(_vars={"n": "4"})
    for seed in range(10):
        ctx.rng = random.Random(seed)
        assert resolve_text("{a|{= $n * 2}}", ctx) in ("a", "8")


def test_resolve_error_prints_nothing_and_warns() -> None:
    ctx = _Ctx(_vars={"look": "red"})
    assert resolve_text("x {= $look * 2 } y", ctx) == "x  y"
    assert len(ctx.warnings) == 1
    w = ctx.warnings[0]
    assert w["type"] == "math_error"
    assert w["detail"]["code"] == "not_a_number"
    assert w["detail"]["filled"] == "(red) * 2"


def test_resolve_unset_variable_warns_twice() -> None:
    ctx = _Ctx()
    assert resolve_text("{= $missing + 1}", ctx) == ""
    assert {w["type"] for w in ctx.warnings} == {"unknown_var", "math_error"}
    assert [w["detail"]["code"] for w in ctx.warnings if w["type"] == "math_error"] == [
        "empty_variable",
    ]


def test_negative_variable_is_one_operand() -> None:
    ctx = _Ctx(_vars={"x": "-3"})
    assert resolve_text("{= 2 - $x}", ctx) == "5"
    assert resolve_text("{= $x ^ 2}", ctx) == "9"


def test_escape_in_math_is_literal_dollar() -> None:
    ctx = _Ctx()
    assert resolve_text("{= $$5 }", ctx) == ""
    assert ctx.warnings[0]["detail"]["code"] == "bad_character"


def test_has_math_block() -> None:
    assert has_math_block("a {= 1 + 2 } b")
    assert has_math_block("{red|{= $n * 2}}")
    assert not has_math_block("{= 1 + 2")
    assert not has_math_block("{word} { = 1}")

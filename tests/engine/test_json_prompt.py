"""JSON templates: the corpus shared with src/extension/json-prompt.ts."""
import json
from pathlib import Path

import pytest

from engine.json_prompt import JsonPromptError, dump, parse, try_parse
from engine.syntax.types import ListVar
from engine.template import resolve_json

CORPUS = json.loads(
    (Path(__file__).parents[1] / "fixtures" / "json-prompt-corpus.json").read_text("utf-8"),
)


def _ctx(vars_: dict) -> dict:
    return {k: ListVar(v["items"], v["sep"]) if isinstance(v, dict) else v
            for k, v in vars_.items()}


@pytest.mark.parametrize("case", CORPUS, ids=[c["name"] for c in CORPUS])
def test_corpus(case):
    if "error" in case:
        with pytest.raises(JsonPromptError) as err:
            resolve_json(case["template"], _ctx(case["vars"]))
        assert {"message": err.value.message, "line": err.value.line} == case["error"]
        return
    out = resolve_json(case["template"], _ctx(case["vars"]))
    assert out == case["output"]
    if out:
        json.loads(out)


def test_any_rolled_value_keeps_the_json_valid():
    template = '{"a": "a $x fox", "b": $x, "c": [{"d": "$x"}, $x]}'
    rolled = ['"', "\\", 'a "b', "one\ntwo", "}", '{"', '["', "\u0001a", '" x', "$x", "{a|b}"]
    for value in rolled:
        data = json.loads(resolve_json(template, {"x": value}))
        assert value.strip() in str(data["b"])


def test_reads_are_collected_for_the_negative():
    reads: list = []
    resolve_json('{"a": "$x", "b": $y, "c": "$$z"}', {"x": "1", "y": "2"}, reads=reads)
    assert [name for name, _ in reads] == ["x", "y"]


def test_dump_lays_out_and_try_parse_refuses_plain_text():
    assert dump(parse('{"a":[1,{"b":"c"}],"d":{}}'), indent=2) == json.dumps(
        {"a": [1, {"b": "c"}], "d": {}}, indent=2)
    assert try_parse("[cat], dog") is None
    assert try_parse("{a|b}") is None
    assert try_parse('{"a": $x}') is None

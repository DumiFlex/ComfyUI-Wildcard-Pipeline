"""WP Prompt Assembler with Format: JSON."""
import json

import pytest

from engine.assembler_frames import is_json, parse
from wp_nodes.assembler_node import WPPromptAssembler
from wp_nodes.types import ContextPayload

JSON_FORMAT = '{"format": "json"}'


def _run(template, ctx, frames=JSON_FORMAT, negative="$negatives"):
    payload = ContextPayload(
        context={k: v for k, v in ctx.items() if not k.startswith("__")},
        internals={k: v for k, v in ctx.items() if k.startswith("__")},
    )
    return WPPromptAssembler.execute(payload, template, negative, frames).values


def test_values_are_escaped_and_empty_ones_leave():
    ctx = {"subject": 'a "wild" fox', "mood": ""}
    prompt, _ = _run('{"scene": "$subject at dawn", "mood": "$mood"}', ctx)
    assert json.loads(prompt) == {"scene": 'a "wild" fox at dawn'}


def test_text_format_is_unchanged():
    prompt, _ = _run('{"scene": "$subject"}', {"subject": 'a "wild" fox'}, frames="")
    assert prompt == '{"scene": "a "wild" fox"}'


def test_internal_variables_stay_out():
    ctx = {"a": "x", "b": "y", "__wp_internal_flags__": {"b": True}}
    prompt, _ = _run('{"a": "$a", "b": "$b"}', ctx)
    assert prompt == '{"a":"x"}'


def test_the_negative_is_text_and_follows_what_the_json_used():
    ctx = {"a": "x", "b": "y", "__wp_negatives__": {
        "a": [{"text": "blur", "pick": None}], "b": [{"text": "fog", "pick": None}]}}
    assert _run('{"a": "$a"}', ctx)[1] == "blur"


def test_a_mistake_stops_the_run_and_says_where():
    with pytest.raises(ValueError, match=r"line 2.*A comma or } is missing"):
        _run('{"a": "x",\n "b": "y" "c": 1}', {})


def test_a_frame_with_its_own_template_names_the_frame():
    frames = '{"format": "json", "1": {"template": "{"}}'
    ctx = {"__wp_loop_index__": 1, "__wp_loop_count__": 3}
    with pytest.raises(ValueError, match=r"loop frame 2"):
        _run('{"a": 1}', ctx, frames)
    assert _run('{"a": 1}', {"__wp_loop_index__": 0}, frames)[0] == '{"a":1}'


def test_a_single_image_names_no_frame():
    ctx = {"__wp_loop_index__": 0, "__wp_loop_count__": 1}
    with pytest.raises(ValueError) as err:
        _run("{", ctx)
    assert "loop frame" not in str(err.value)


def test_format_sits_beside_the_frames():
    raw = '{"format": "json", "2": {"template": "T"}}'
    assert is_json(raw) and parse(raw) == {2: {"template": "T"}}
    assert not is_json("") and not is_json("[1]") and not is_json('{"format": "text"}')

"""WP File Name's naming rules (engine/file_name.py)."""
from datetime import datetime

import pytest

from engine.file_name import FileNameConfig, clean_value, clock_text, parse_config, render
from engine.syntax.types import ListVar

NOW = datetime(2026, 12, 22, 9, 5, 7)


def name(template, seed=None, frame=None, count=1, sep="-", longest=40, **ctx):
    return render(FileNameConfig(template, sep, longest), ctx, NOW,
                  seed=seed, frame=frame, count=count).name


def test_typed_slash_is_a_folder_and_a_slash_in_a_value_is_not():
    assert name("$who/$outfit", who="AC/DC fan", outfit=r"..\..\etc") == "AC-DC-fan/etc"
    assert name(r"a\b", ) == "a/b"


@pytest.mark.parametrize("value, want", [
    ('red coat, "vintage" 50%\nwool / silk: long', "red-coat-vintage-50-wool-silk-long"),
    ("(red coat:1.2), [hat]", "red-coat-hat"),
    ("a girl's hat <lora:sdxl/style:0.8>", "a-girls-hat"),
    ("<lora:sdxl/anna_v2.safetensors:0.8>", "anna_v2"),
    ("embedding:easyneg", "easyneg"),
    ("long_hair - wavy", "long_hair-wavy"),
    ("..", ""),
    ("a\u200bb\x00c", "a-b-c"),
    ("-5", "-5"),
    ("1.5", "1.5"),
    ("été 東京", "été-東京"),
])
def test_clean_value(value, want):
    assert clean_value(value) == want


def test_long_values_are_cut_at_a_word():
    assert clean_value("a red coat with golden buttons", "_", 12) == "a_red_coat"
    assert clean_value("supercalifragilistic", "-", 10) == "supercalif"
    assert clean_value("a red coat", " ", 40) == "a red coat"


@pytest.mark.parametrize("template, want", [
    ("a_$x_$b", "a_B"),
    ("a_$x", "a"),
    ("$x-$x-$b", "B"),
    ("$b_$x_$x_$b", "B_B"),
    ("a_$x$b", "a_B"),
    ("$x/$b", "B"),
    ("$b/$x", "B/ComfyUI"),
    ("$x", "ComfyUI"),
    ("", "ComfyUI"),
])
def test_an_empty_value_leaves_with_its_separator(template, want):
    assert name(template, x="", b="B") == want


def test_underscore_after_a_variable_is_a_separator():
    assert name("$outfit_$style_01", outfit="coat", style="ink") == "coat_ink_01"
    # A variable that really is called that wins.
    assert name("$style_01", style="ink", style_01="oil") == "oil"
    axes = {"__wp_axes__": {"o": {"SHOES": "boots", "SHOE_KIND": "x"}}}
    assert name("$o.SHOES_$b", o="coat", b="B", **axes) == "boots_B"
    assert name("$o.SHOE_KIND", o="coat", **axes) == "x"
    assert name("$n.num_x", n="3") == "3_x"
    got = render(FileNameConfig("$nope_$b"), {"b": "B"}, NOW)
    assert (got.name, got.missing) == ("B", ["nope"])


def test_date_time_seed_and_frame():
    assert name("%date%/%time%") == "2026-12-22/09-05-07"
    assert name("%date:yyyy/MM-dd%_%hour%%minute%") == "2026/12-22_0905"
    assert name("s%seed%_%frame%", seed=42, frame=2, count=12) == "s42_03"
    assert name("x_%frame%") == "x"
    # Save Image fills these in itself.
    assert name("%width%x%height%") == "%width%x%height%"
    assert clock_text("%date%-$x-%second%", NOW) == "2026-12-22|07"
    assert clock_text("$x-%seed%", NOW) == ""


def test_accessors_math_and_escapes():
    picks = ListVar(items=["red", "blue"], sep=", ")
    assert name("$c.1-$c", c=picks) == "blue-red-blue"
    assert name("f{= $n * 2 }", n="4") == "f8"
    assert name("$$5_$n", n="4") == "$5_4"


def test_never_leaves_the_output_folder_and_never_breaks_windows():
    assert name("/../../x/./y") == "x/y"
    assert name("C:/x") == "C-/x"
    assert name("con/$a", a="nul") == "_con/_nul"
    assert name("a. /b. ") == "a/b"
    assert len(name("$a" * 9, a="é" * 200, longest=200).encode()) <= 200


def test_parse_config():
    cfg = parse_config('{"template": "$a", "separator": "_", "max_length": 9999}')
    assert (cfg.template, cfg.separator, cfg.max_length) == ("$a", "_", 200)
    for bad in ("", "nope", "[]", None, '{"template": 3, "separator": "/", "max_length": true}'):
        assert parse_config(bad) == FileNameConfig()

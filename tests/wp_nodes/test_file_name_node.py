"""WP File Name as ComfyUI runs it."""
import json

from wp_nodes.file_name_node import WPFileName
from wp_nodes.types import PipelineContext


def run(template, context=None, text=None, **cfg):
    out = WPFileName.execute(json.dumps({"template": template, **cfg}), context, text)
    assert out.ui["wp_file_name"] == [out.args[0]]
    return out.args[0]


def payload(vars_, internals=None, **debug):
    return PipelineContext.Type(context=vars_, debug=debug, internals=internals or {})


def test_works_without_a_context():
    named = run("$text/image", text="sdxl/juggernaut XL.safetensors")
    assert named == "sdxl-juggernaut-XL/image"
    assert run("portrait") == "portrait"


def test_reads_internal_variables_accessors_seed_and_frame():
    ctx = payload(
        {"hero": "a fox", "size": "832x1216"},
        {"__wp_internal_flags__": {"hero": True}, "__wp_loop_index__": 1, "__wp_loop_count__": 10,
         "__wp_axes__": {"hero": {"KIND": "animal"}}},
        node_seed=7,
    )
    assert run("$hero.KIND/$hero_%seed%_%frame%", ctx) == "animal/a-fox_7_02"


def test_wired_text_wins_over_an_upstream_variable_called_text():
    assert run("$text", payload({"text": "up"}), text="wired") == "wired"


def test_runs_again_only_when_the_clock_matters():
    assert WPFileName.fingerprint_inputs('{"template": "$a"}') == ""
    assert WPFileName.fingerprint_inputs('{"template": "%year%"}', text=None) != ""


def test_schema():
    schema = WPFileName.define_schema()
    assert [i.name for i in schema.inputs] == ["context", "text", "wp_file_name"]

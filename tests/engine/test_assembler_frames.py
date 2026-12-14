from engine import assembler_frames as af


def test_parse_keeps_frame_keys_with_text():
    raw = (
        '{"2": {"template": "a", "x": 1}, "03": {"negative": ""}, '
        '"x": {"template": "b"}, "4": {"template": 5}}'
    )
    assert af.parse(raw) == {2: {"template": "a"}, 3: {"negative": ""}}
    assert af.parse("") == {}
    assert af.parse("{bad") == {}
    assert af.parse(["x"]) == {}


def test_at_frame_swaps_only_what_the_frame_has():
    raw = {"1": {"template": "T1"}, "2": {"negative": "N2"}}
    assert af.at_frame("T", "N", raw, None) == ("T", "N")
    assert af.at_frame("T", "N", raw, 0) == ("T", "N")
    assert af.at_frame("T", "N", raw, 1) == ("T1", "N")
    assert af.at_frame("T", "N", raw, 2) == ("T", "N2")

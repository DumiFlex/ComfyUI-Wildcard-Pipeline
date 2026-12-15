"""Who can fix a pack check finding (`engine/ai/pack/owners.py`)."""
from engine.ai.pack import owners

PLAN = {
    "graph": None,
    "items": [
        {"key": "i1", "kind": "wildcard", "name": "Hat", "var": "hat"},
        {"key": "i2", "kind": "library", "name": "Colours", "var": "colour"},
    ],
}


def test_owner_of_routes_each_finding():
    own = owners.owner_of
    # A rule's dead end filed under its target wildcard is the plan's.
    assert own(PLAN, "i1", "Hat rules out every option when $season is winter") == "plan"
    assert own(PLAN, "i1", "fallback_used (12 of 40 runs)") == "plan"
    # The item's own text: its rebuild fixes it.
    assert own(PLAN, "i1", "its options already name what $colour picks: red") == "slot"
    # The code's own: no model answer changes it.
    assert own(PLAN, "i1", "the prompt shows { } or @{ } as written") == "code"
    assert own(PLAN, None, "3 of 40 runs failed") == "code"
    # Pack notes are the plan's, a missing item is its own to retry.
    assert own(PLAN, None, "Rule broken in 4 of 40 runs: Elves never use guns") == "plan"
    assert own(PLAN, None, "Not built: Hat") == "slot"
    # A library item is the user's: only the plan can stop using it.
    assert own(PLAN, "i2", "anything") == "plan"


def test_with_owners_and_split():
    report = {"problems": {"i1": ["fallback_used (1 of 2 runs)", "overlap with $colour"]},
              "notes": ["2 of 40 runs failed", "Nothing reads $hat (Hat)"]}
    out = owners.with_owners(PLAN, report)
    assert out["owners"] == {"i1": ["plan", "slot"]}
    assert out["note_owners"] == ["code", "plan"]
    by = owners.split(out)
    assert by["slot"] == {"i1": ["overlap with $colour"]}
    assert by["plan"] == {"i1": ["fallback_used (1 of 2 runs)"], "": ["Nothing reads $hat (Hat)"]}
    assert by["code"] == {"": ["2 of 40 runs failed"]}

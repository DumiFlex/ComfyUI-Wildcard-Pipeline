"""What **Check with AI** hands the converter: repaired lines, new names and
joined lists, each checked again."""
from __future__ import annotations

from typing import Any

from engine.wildcard_files import SourceFile, convert_files

FILES = [
    SourceFile("p/hats.txt", b"red hat\nblue __colour__ hat\ncap with ${logo}\n<ppp:foo>"),
    SourceFile("colors.txt", b"red\nblue"),
    SourceFile("hair_red.txt", b"auburn\ncopper"),
    SourceFile("hair_blonde.txt", b"honey\nash blonde"),
    SourceFile("main.txt", b"a __p/hats__, __hair_red__ hair"),
]


def _run(**kw: Any) -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    got = convert_files(FILES, samples=0, **kw)
    rows = {r["name"]: r for r in got["payload"]["wildcards"]}
    plan = {p["name"]: p for p in got["report"]["plan"]}
    return got["report"], rows, plan


def _values(row: dict[str, Any]) -> list[str]:
    return [o["value"] for o in row["payload"]["options"]]


def test_the_report_lists_the_lines_that_lost_something():
    report, rows, plan = _run()
    assert plan["p/hats"]["fidelity"] == "lossy"
    assert report["fix_total"] == 3
    first = report["fix_lines"][0]
    assert first["source"] == "blue __colour__ hat" and first["wildcard"] == rows["p/hats"]["id"]
    assert first["notes"] == [{"kind": "unresolved_reference", "detail": "__colour__"}]


def test_repairs_replace_and_leave_out_lines():
    report, rows, _ = _run()
    a, b, c = (x["option"] for x in report["fix_lines"])
    ref = f"@{{{rows['colors']['id']}#colors}} hat"
    report, rows, plan = _run(repairs={a: ref, b: "cap with a logo", c: None})
    assert _values(rows["p/hats"]) == ["red hat", ref, "cap with a logo"]
    assert report["fix_total"] == 0
    assert plan["p/hats"]["fidelity"] == "close"
    assert plan["colors"]["referenced_by"] == 1
    kinds = {n["kind"]: n["count"] for n in report["notes"]}
    assert kinds["line_repaired"] == 3 and "unresolved_reference" not in kinds


def test_a_repair_that_no_longer_fits_is_skipped():
    report, rows, _ = _run()
    a, b, _c = (x["option"] for x in report["fix_lines"])
    report, rows, plan = _run(repairs={
        a: "@{deadbeef#Gone} hat", b: f"@{{{rows['main']['id']}#main}}"})  # main reads hats
    assert _values(rows["p/hats"])[1] == "blue __colour__ hat"
    assert plan["p/hats"]["fidelity"] == "lossy"
    assert next(n for n in report["notes"] if n["kind"] == "repair_skipped")["count"] == 2


def test_names_follow_into_references_and_stay_unique():
    _, rows, _ = _run()
    ids = {n: r["id"] for n, r in rows.items()}
    _, after, _ = _run(names={ids["p/hats"]: "Hats", ids["main"]: "colors"})
    assert after["Hats"]["id"] == ids["p/hats"]
    assert f"@{{{ids['p/hats']}#Hats}}" in _values(after["main"])[0]
    assert after["Hats"]["payload_hash"] == rows["p/hats"]["payload_hash"]
    assert after["main"]["payload_hash"] != rows["main"]["payload_hash"]


def test_a_join_makes_one_tagged_wildcard_and_moves_references():
    _, rows, _ = _run()
    red, blonde = rows["hair_red"]["id"], rows["hair_blonde"]["id"]
    join = {"name": "Hair", "group": "color", "members": {red: "red", blonde: "blonde"}}
    _, after, plan = _run(joins=[join])
    hair = after["Hair"]
    assert "hair_red" not in after and hair["payload"]["tag_groups"] == {"color": ["red", "blonde"]}
    assert f"@{{{hair['id']}#Hair:red}}" in _values(after["main"])[0]
    assert plan["Hair"]["structure"] == "join"
    assert [m["name"] for m in plan["Hair"]["merged_from"]] == ["hair_red", "hair_blonde"]


def test_a_join_with_one_list_or_one_tag_twice_is_skipped():
    _, rows, _ = _run()
    red, blonde = rows["hair_red"]["id"], rows["hair_blonde"]["id"]
    for members in ({red: "red"}, {red: "red", blonde: "red"}, {red: "red", "nope0000": "x"}):
        report, after, _ = _run(joins=[{"name": "Hair", "group": "color", "members": members}])
        assert "Hair" not in after and "hair_red" in after
        assert any(n["kind"] == "join_skipped" for n in report["notes"])


def test_tag_groups_rename_by_the_first_name_after_a_rename():
    files = [SourceFile(f"clothes/{g}/{s}.txt", b"a\nb") for g in ("old", "new")
             for s in ("top", "shoes")]
    first = convert_files(files, samples=0)["report"]["plan"][0]
    group = first["tag_groups"][0]["name"]
    plan = convert_files(files, samples=0, names={first["id"]: "Outfit"},
                         axis_names={first["axis_key"]: {group: "era"}})["report"]["plan"][0]
    assert plan["name"] == "Outfit" and plan["axis_key"] == first["axis_key"]
    assert plan["tag_groups"][0]["name"] == "era"

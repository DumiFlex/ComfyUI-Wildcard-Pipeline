"""Docs pages an answer names become links, and the ones it read are known."""
from __future__ import annotations

import pytest

from engine.ai import docs

PAGE = docs.page("test-runner")
SECTION = PAGE["sections"][0]["title"]
TO = "docs:test-runner#What%20it%27s%20for"


@pytest.mark.parametrize("text,linked", [
    ("More: Docs › test-runner.", "More: [Docs › Test Runner](docs:test-runner)."),
    (f"Docs › Test Runner › {SECTION}", f"[Docs › Test Runner › {SECTION}]({TO})"),
    (f"See `Docs > Test Runner > {SECTION}`.", f"See [Docs › Test Runner › {SECTION}]({TO})."),
    ("**Docs › Test Runner**", "**[Docs › Test Runner](docs:test-runner)**"),
    ("[Docs › Test Runner](https://x.test/a)", "[Docs › Test Runner](docs:test-runner)"),
    ("Docs › Test Runner › Not there", "[Docs › Test Runner](docs:test-runner) › Not there"),
    ("Docs › Nothing like it", "Docs › Nothing like it"),
    ("```\nDocs › Test Runner\n```", "```\nDocs › Test Runner\n```"),
    ("The docs say so.", "The docs say so."),
])
def test_a_named_page_becomes_a_link_once(text, linked):
    assert docs.link_mentions(text) == linked
    assert docs.link_mentions(linked) == linked


def test_every_section_can_be_linked():
    for p in docs.pages():
        for s in p.get("sections") or []:
            said = f"Docs › {p['title']} › {s['title']}"
            assert docs.link_mentions(said).startswith(f"[{said}](docs:"), said


def test_the_page_a_call_read():
    got = docs.source("docs_read", {"page": "test-runner", "section": "what it"})
    assert got == {"page": "test-runner", "title": "Test Runner", "section": SECTION}
    assert docs.source("docs_read", {"page": "nope"}) is None
    topic = "how do I compare a test run against a baseline"
    found = docs.source("explain", {"topic": topic})
    assert found
    head = f"Docs › {found['title']} › {found['section']} "
    assert docs.explain(topic).startswith(head)
    assert docs.source("explain", {"topic": "zzqqxx"}) is None

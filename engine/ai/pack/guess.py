"""Eval switches for the Pack builder's guessing layer: code that rewrites
what the model planned or wrote to match what it thinks the request meant.

Off only in evals (``scripts/ai_pack_evals.py --guess-off``), to measure
what each group adds on a given model; the app always runs them all. The
compile, ids, the engine test runs, the checks and the repairs they send
back are not in here: they are not guesses.
"""
from __future__ import annotations

GROUPS: dict[str, str] = {
    "request": "plan edits read off the request (picks, slots, request needs, loop as story, "
               "trimmed model families, unasked lead words)",
    "tidy": "slots dropped or shown by the code (model slots, writing-style slots, unread "
            "slots) and the built pack's tidy (sibling pieces, repeats, attributes, dead ends)",
    "text": "option text rewritten after the slot call (arrows, sibling picks, glued and "
            "list options, placeholders, underscores, kin words)",
}

#: Groups switched off for this process (evals only).
OFF: set[str] = set()


def on(group: str) -> bool:
    """Whether ``group`` of the guessing layer runs."""
    return group not in OFF

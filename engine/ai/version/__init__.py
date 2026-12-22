"""Make a version of a whole bundle ("a Flux version", "make it all winter").

The model only writes texts (`ask`); everything that has to follow is done
here, by code: the parts and texts of a bundle (`tree`), the rules that test
an option's wording (`rules`), old and new run on the same seeds (`check`)
and the one import commit that saves a copy or changes the bundle (`save`).
"""
from __future__ import annotations

from engine.ai.version.check import compare_prompt, run_test
from engine.ai.version.rules import sync_rules
from engine.ai.version.save import (
    blocked_parts,
    copied_parts,
    other_bundles,
    outside_rules,
    save_ops,
)
from engine.ai.version.tree import Part, Slot, Tree, TreeError, apply_texts, read_tree

__all__ = [
    "Part", "Slot", "Tree", "TreeError", "apply_texts", "blocked_parts", "compare_prompt",
    "copied_parts", "other_bundles", "outside_rules", "read_tree", "run_test",
    "save_ops", "sync_rules",
]

"""Tools for AI agents (and people) working on WP packs and workflows
without ComfyUI: load a saved workflow, run its WP nodes headless, report
what each Assembler prints per frame.

Never imported by ComfyUI itself (the package `__init__` doesn't load it);
the CLI is ``python -m wp_agent``.
"""

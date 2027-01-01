"""The agent skill (``SKILL.md``) and its installed copies.

A skill has to lie in the agent's own skills folder, so it is a copy, and an
extension update leaves that copy behind: the agent then works by old
instructions with new tools. :func:`outdated` finds such copies (the folders
agents use, the ones ``--to`` wrote to, and the working folder) and the
server says so once an agent starts.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

NAME = "wildcard-pipeline"
SOURCE = Path(__file__).resolve().parent / "SKILL.md"
#: Where agents keep a user's skills: ``~/.claude/skills``, ``~/.agents/skills``,
#: ``~/.config/opencode/skills`` … all have one of these shapes.
PATTERNS = (".*/skills", ".*/*/skills")


def text() -> str:
    return SOURCE.read_text(encoding="utf-8")


def _record() -> Path:
    return Path.home() / ".comfyui" / "wp-agent-skills.json"


def _recorded() -> list[str]:
    try:
        raw = json.loads(_record().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    return [p for p in raw if isinstance(p, str)] if isinstance(raw, list) else []


def install(folder: str) -> Path:
    """Write ``<folder>/wildcard-pipeline/SKILL.md`` and remember it."""
    dest = Path(folder).expanduser().resolve() / NAME / "SKILL.md"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text(), encoding="utf-8")
    try:
        _record().parent.mkdir(parents=True, exist_ok=True)
        _record().write_text(
            json.dumps(sorted({*_recorded(), os.fspath(dest)}), indent=1), encoding="utf-8")
    except OSError:
        pass  # only the reminder after an update depends on it
    return dest


def installed() -> list[Path]:
    """Every copy we can find, each once."""
    found = [Path(p) for p in _recorded()]
    for base in (Path.home(), Path.cwd()):
        for pattern in PATTERNS:
            try:
                found += sorted(base.glob(f"{pattern}/{NAME}/SKILL.md"))
            except OSError:
                continue
    for env in ("CLAUDE_CONFIG_DIR", "CODEX_HOME"):
        if os.environ.get(env):
            found.append(Path(os.environ[env]) / "skills" / NAME / "SKILL.md")
    out: dict[str, Path] = {}
    for p in found:
        try:
            if p.is_file() and p.resolve() != SOURCE:
                out.setdefault(os.fspath(p.resolve()), p)
        except OSError:
            continue
    return list(out.values())


def outdated() -> list[Path]:
    """Installed copies that don't say what this version's skill says."""
    now = text().split()
    old = []
    for p in installed():
        try:
            if p.read_text(encoding="utf-8", errors="replace").split() != now:
                old.append(p)
        except OSError:
            continue
    return old


def update() -> list[Path]:
    """Bring every outdated copy up to date, keeping the old one beside it."""
    done = []
    for p in outdated():
        p.with_name("SKILL.md.bak").write_bytes(p.read_bytes())
        p.write_text(text(), encoding="utf-8")
        done.append(p)
    return done


def command() -> str:
    return f'"{sys.executable}" "{SOURCE.parent}" skill --update'


def notice() -> str:
    """One line for the agent when its instructions may be old, else ''."""
    old = outdated()
    if not old:
        return ""
    return (
        "The installed wildcard-pipeline skill is not the one of this version: "
        + ", ".join(map(str, old[:4])) + ". Where it and these tools disagree, follow the tools "
        f"and wp_guide. Tell the user, and offer to update it by running: {command()}"
    )

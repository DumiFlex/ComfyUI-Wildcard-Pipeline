"""The two agent skills and their installed copies: ``SKILL.md`` (working on
files safely) and ``PACKS.md`` (writing a good pack).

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
PACKS = "wildcard-pipeline-packs"
SOURCE = Path(__file__).resolve().parent / "SKILL.md"
#: Each skill's name and the file its copies come from. Two are enough:
#: agents pick worse from more.
SOURCES = {NAME: SOURCE, PACKS: SOURCE.with_name("PACKS.md")}
#: Where agents keep a user's skills: ``~/.claude/skills``, ``~/.agents/skills``,
#: ``~/.config/opencode/skills`` … all have one of these shapes.
PATTERNS = (".*/skills", ".*/*/skills")


def text(name: str = NAME) -> str:
    return SOURCES[name].read_text(encoding="utf-8")


def _record() -> Path:
    return Path.home() / ".comfyui" / "wp-agent-skills.json"


def _recorded() -> list[str]:
    try:
        raw = json.loads(_record().read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    return [p for p in raw if isinstance(p, str)] if isinstance(raw, list) else []


def install(folder: str) -> list[Path]:
    """Write ``<folder>/<skill>/SKILL.md`` for both skills and remember them."""
    done = []
    for name in SOURCES:
        dest = Path(folder).expanduser().resolve() / name / "SKILL.md"
        _write(dest, text(name))
        done.append(dest)
    return done


def _write(dest: Path, body: str) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(body, encoding="utf-8")
    try:
        _record().parent.mkdir(parents=True, exist_ok=True)
        _record().write_text(
            json.dumps(sorted({*_recorded(), os.fspath(dest)}), indent=1), encoding="utf-8")
    except OSError:
        pass  # only the reminder after an update depends on it


def installed() -> list[Path]:
    """Every copy we can find, each once."""
    found = [Path(p) for p in _recorded()]
    for base in (Path.home(), Path.cwd()):
        for pattern in PATTERNS:
            try:
                for name in SOURCES:
                    found += sorted(base.glob(f"{pattern}/{name}/SKILL.md"))
            except OSError:
                continue
    for env in ("CLAUDE_CONFIG_DIR", "CODEX_HOME"):
        if os.environ.get(env):
            found += [Path(os.environ[env]) / "skills" / name / "SKILL.md" for name in SOURCES]
    out: dict[str, Path] = {}
    for p in found:
        try:
            if p.parent.name in SOURCES and p.is_file() and p.resolve() != SOURCE:
                out.setdefault(os.fspath(p.resolve()), p)
        except OSError:
            continue
    return list(out.values())


def outdated() -> list[Path]:
    """Installed copies that don't say what this version's skill says, and
    the second skill where only the first was installed (it came later)."""
    now = {name: text(name).split() for name in SOURCES}
    old = []
    for p in installed():
        try:
            if p.read_text(encoding="utf-8", errors="replace").split() != now[p.parent.name]:
                old.append(p)
        except OSError:
            continue
        second = p.parent.parent / PACKS / "SKILL.md"
        if p.parent.name == NAME and not second.exists():
            old.append(second)
    return old


def update() -> list[Path]:
    """Bring every outdated copy up to date, keeping the old one beside it."""
    done = []
    for p in outdated():
        if p.is_file():
            p.with_name("SKILL.md.bak").write_bytes(p.read_bytes())
        _write(p, text(p.parent.name))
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
        "The installed wildcard-pipeline skills are not the ones of this version: "
        + ", ".join(map(str, old[:4])) + ". Where it and these tools disagree, follow the tools "
        f"and wp_guide. Tell the user, and offer to update them by running: {command()}"
    )

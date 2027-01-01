"""Plain-text renderings of runner results, short enough for small models."""
from __future__ import annotations

from collections import Counter
from typing import Any

from wp_agent.runner import RunResult


def run_text(
    results: list[RunResult], *, show_vars: bool = False, max_runs: int = 5,
    show_all: bool = False,
) -> str:
    """One block per run: each output's prompt per frame, then warnings,
    guessed inputs, skipped nodes and errors (each listed once). An
    Assembler whose prompt goes on through a Prompt Cleaner is left out
    (the Cleaner shows the final text) unless ``show_all``."""
    lines: list[str] = []
    for r_i, res in enumerate(results[:max_runs]):
        if len(results) > 1:
            lines.append(f"=== run {r_i + 1} of {len(results)} ===")
        negatives: dict[str, str] = {}  # the last one each node printed
        for out in res.outputs:
            if out.get("cleaned") and not show_all:
                continue
            frames = out["frames"]
            for fr in frames:
                tag = out["node"]
                if len(frames) > 1:
                    tag += f" · frame {fr['frame'] + 1}/{len(frames)}"
                lines.append(f"[{tag}]")
                lines.append(f"  + {fr['positive']}")
                neg = fr.get("negative")
                if neg and len(neg) > 60 and negatives.get(out["node"]) == neg:
                    lines.append("  - (same negative as above)")
                elif neg:
                    lines.append(f"  - {neg}")
                negatives[out["node"]] = neg or ""
        for saved in res.file_names:
            for i, name in enumerate(saved["names"]):
                tag = saved["node"]
                if len(saved["names"]) > 1:
                    tag += f" · frame {i + 1}/{len(saved['names'])}"
                lines.append(f"[{tag}] file name: {name}")
        if show_vars:
            for ctx in res.contexts:
                for fr in ctx["frames"]:
                    tag = ctx["node"]
                    if len(ctx["frames"]) > 1:
                        tag += f" · frame {fr['frame'] + 1}"
                    pairs = ", ".join(f"${k}={v!s:.60}" for k, v in sorted(fr["vars"].items()))
                    lines.append(f"[vars {tag}] {pairs}")
    if len(results) > max_runs:
        lines.append(f"… {len(results) - max_runs} more runs not shown")

    warn = Counter()
    for res in results:
        for ctx in res.contexts:
            for fr in ctx["frames"]:
                for w in fr["warnings"]:
                    warn[(ctx["node"], w.get("type", ""), w.get("message", ""))] += 1
    if warn:
        lines.append("Warnings:")
        for (node, wtype, msg), n in warn.most_common(30):
            lines.append(f"  {node}: {wtype}: {msg}" + (f" (×{n})" if n > 1 else ""))
    first = results[0] if results else RunResult()
    if first.needs:
        lines.append("Inputs the run had to guess or was given:")
        for n in first.needs:
            src = f" from {n['from']}" if n.get("from") else ""
            lines.append(f"  {n['node']} · {n['input']}{src} = {n['used']!r} ({n['how']})")
    if first.skipped:
        lines.append("Not run:")
        for s in first.skipped:
            lines.append(f"  {s['node']}: {s['reason']}")
    errors = {(e["node"], e["error"]) for res in results for e in res.errors}
    if errors:
        lines.append("Errors:")
        for node, err in sorted(errors):
            lines.append(f"  {node}: {err}")
    if not any(res.outputs for res in results):
        lines.append("No Prompt Assembler ran: wire one after the last WP Context.")
    return "\n".join(lines)


def hints_text(found: list[dict[str, Any]]) -> str:
    """`prompt_check.hints` as lines."""
    return "\n".join(["Look at:", *(
        f"  {h['node']}: {h['problem']} ({h['prompts']} of {h['of']} prompts), e.g. {h['example']}"
        for h in found[:12])])


def _wanted(name: str, show: list[str] | None) -> bool:
    return not show or name in {v.strip().lstrip("$") for v in show}


def tally(results: list[RunResult]) -> tuple[dict[str, Counter[str]], int]:
    """Each variable's values counted over runs and frames, and how many
    frames that was."""
    seen: dict[str, Counter[str]] = {}
    total = 0
    for res in results:
        total += max((len(ctx["frames"]) for ctx in res.contexts), default=0)
        # Each variable as the last node that has it left it (the contexts come
        # in chain order; a node on a side branch has only its own).
        last: dict[str, dict[str, Any]] = {}
        for ctx in res.contexts:
            last.update({k: ctx for fr in ctx["frames"] for k in fr["vars"]})
        for k, ctx in last.items():
            for fr in ctx["frames"]:
                seen.setdefault(k, Counter())[str(fr["vars"].get(k, ""))] += 1
    return seen, total


def prompts(res: RunResult) -> list[tuple[str, str]]:
    """What a run ends up sending on: each output's texts, frame by frame."""
    return [(str(fr["positive"]), str(fr.get("negative") or ""))
            for out in res.outputs if not out.get("cleaned") for fr in out["frames"]]


def problems(results: list[RunResult]) -> set[str]:
    """Every warning and error the runs gave, as lines."""
    return {f"{ctx['node']}: {w.get('message') or w.get('type')}"
            for r in results for ctx in r.contexts for fr in ctx["frames"]
            for w in fr["warnings"]} | {
        f"{e['node']} failed: {e['error']}" for r in results for e in r.errors}


def counts_text(
    results: list[RunResult], top: int = 8, show: list[str] | None = None,
) -> str:
    """How often each variable took each value across runs (all frames).
    Ones that never moved share a line; ``show`` keeps only these."""
    seen, total = tally(results)
    lines = [f"Values over {total} frame(s):"]
    missing = [v.strip().lstrip("$") for v in show or [] if v.strip().lstrip("$") not in seen]
    if missing:
        lines.append("  Never set: " + ", ".join(f"${v}" for v in missing))
    still: dict[bool, list[str]] = {True: [], False: []}
    for name in sorted(seen):
        if not _wanted(name, show):
            continue
        c = seen[name]
        if len(c) == 1 and total > 1 and not show:
            value = next(iter(c))
            still[not value].append(f"${name}" + (f" {value!s:.40}" if value else ""))
            continue
        parts = ", ".join(
            f"{v or '(empty)':.40} {n * 100 // c.total()}%" for v, n in c.most_common(top))
        more = f" (+{len(c) - top} more)" if len(c) > top else ""
        lines.append(f"  ${name}: {parts}{more}")
    for empty, word in ((False, "Always the same"), (True, "Always empty")):
        if still[empty]:
            lines.append(f"  {word}: {', '.join(still[empty])}")
    return "\n".join(lines)


def full(results: list[RunResult], show: list[str] | None = None) -> list[dict[str, Any]]:
    """Every result as data. A Context passes on everything it got, so each
    one lists only the variables it set or changed since the node before."""
    out = []
    for res in results:
        data = res.as_dict()
        before: dict[int, dict[str, Any]] = {}
        contexts = []
        for ctx in res.contexts:
            frames = []
            for fr in ctx["frames"]:
                prev = before.get(fr["frame"], {})
                frames.append({
                    "frame": fr["frame"],
                    "set": {k: v for k, v in fr["vars"].items()
                            if _wanted(k, show) and (k not in prev or prev[k] != v)},
                    **({"warnings": fr["warnings"]} if fr["warnings"] else {}),
                })
                before[fr["frame"]] = fr["vars"]
            contexts.append({"node": ctx["node"], "frames": frames})
        out.append({k: v for k, v in {**data, "contexts": contexts}.items() if v})
    return out


def as_json(results: list[RunResult]) -> list[dict[str, Any]]:
    return [r.as_dict() for r in results]

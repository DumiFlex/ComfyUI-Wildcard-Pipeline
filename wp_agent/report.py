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
                if fr.get("negative"):
                    lines.append(f"  - {fr['negative']}")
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


def counts_text(results: list[RunResult], top: int = 8) -> str:
    """How often each variable took each value across runs (all frames)."""
    seen: dict[str, Counter[str]] = {}
    total = 0
    for res in results:
        for ctx in res.contexts[-1:]:  # the last Context sees every upstream var
            for fr in ctx["frames"]:
                total += 1
                for k, v in fr["vars"].items():
                    seen.setdefault(k, Counter())[str(v)] += 1
    lines = [f"Values over {total} frame(s):"]
    for name in sorted(seen):
        c = seen[name]
        parts = ", ".join(f"{v!s:.40} {n * 100 // max(total, 1)}%" for v, n in c.most_common(top))
        more = f" (+{len(c) - top} more)" if len(c) > top else ""
        lines.append(f"  ${name}: {parts}{more}")
    return "\n".join(lines)


def as_json(results: list[RunResult]) -> list[dict[str, Any]]:
    return [r.as_dict() for r in results]

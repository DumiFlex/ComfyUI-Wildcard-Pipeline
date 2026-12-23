"""The chat's `versions` and `restore_version` tools.

An item's editor keeps its last saved versions in `payload.history`
(`src/manager/utils/history.ts`, oldest first). `versions` says what changed
since each one, so "what did I change in Outfit?" has an answer, and
`restore_version` proposes a card that puts one back: all of it, or only its
details or its content. Mixed into `chat.Library`.
"""
from __future__ import annotations

import copy
from typing import Any

from engine.ai import derivation as ai_derivation
from engine.ai import wildcard as ai_wildcard
from engine.ai.chat_tools import constraint_rows

#: Changed lines listed per version, and for the one version asked for.
PER_VERSION = 6
ONE_VERSION = 40


def saved_versions(row: dict[str, Any]) -> list[dict[str, Any]]:
    """An item's saved versions, newest first (1 = the save before now)."""
    payload = row.get("payload")
    raw = payload.get("history") if isinstance(payload, dict) else None
    good = [v for v in raw or [] if isinstance(v, dict) and isinstance(v.get("payload"), dict)
            and isinstance(v.get("saved_at"), str)]
    return good[::-1]


def _changes(was: dict[str, str], now: dict[str, str]) -> list[str]:
    """Two sets of named lines as "added / removed / changed" lines."""
    out = [f"added {line}" for key, line in now.items() if key not in was]
    out += [f"removed {line}" for key, line in was.items() if key not in now]
    out += [f"changed {was[key]} → {line}" for key, line in now.items()
            if key in was and was[key] != line]
    return out


class HistoryTools:
    """`versions` and `restore_version`, for `chat.Library`."""

    def _parts(self, kind: str, payload: dict[str, Any]) -> dict[str, str]:
        """An item's content as one line per part, keyed by what stays the
        same when the part is edited (its id)."""
        def rows(key: str) -> list[dict[str, Any]]:
            return [x for x in payload.get(key) or [] if isinstance(x, dict)]

        if kind == "wildcard":
            out = {f"o{o.get('id')}": f"option \"{ai_wildcard.option_line(o, self.refs)}\""  # type: ignore[attr-defined]
                   for o in rows("options")}
            for name, tags in (payload.get("tag_groups") or {}).items():
                out[f"g{name}"] = f"tag group {name} ({', '.join(map(str, tags))})"
            out["var"] = f"variable ${payload.get('var_binding') or ''}"
            return out
        if kind == "fixed_values":
            return {f"v{v.get('id')}": f"${v.get('name', '')} = {v.get('value', '')}"
                    + (f" (negative: {v['negative']})" if v.get("negative") else "")
                    for v in rows("values")}
        if kind == "derivation":
            return {f"r{x.get('id') or n}": "rule \""
                    + self._show(ai_derivation.describe_rule(x)) + "\""  # type: ignore[attr-defined]
                    for n, x in enumerate(rows("rules"))}
        lines = self.read_body(kind, {"payload": payload})  # type: ignore[attr-defined]
        if kind != "constraint":
            return {line.split(" ", 1)[0]: line for line in lines}
        out = {"sides": lines[0], "reach": lines[2]}
        numbered = lines[4:]
        for (what, a, b, _rule), line in zip(constraint_rows(payload), numbered, strict=False):
            out[f"{what}{a}>{b}"] = "rule " + line.split(". ", 1)[-1]
        return out

    def _since(self, kind: str, was: dict[str, Any], now: dict[str, Any]) -> list[str]:
        """What changed from a saved version to the item as it is now."""
        out = []
        for key, word in (("name", "name"), ("description", "description")):
            a, b = str(was.get(key) or ""), str(now.get(key) or "")
            if a != b:
                out.append(f"changed {word} \"{a}\" → \"{b}\"")
        a_tags, b_tags = was.get("tags") or [], now.get("tags") or []
        if sorted(a_tags) != sorted(b_tags):
            out.append(f"changed tags {', '.join(a_tags) or '(none)'} → "
                       f"{', '.join(b_tags) or '(none)'}")
        if (was.get("category_id") or None) != (now.get("category_id") or None):
            names = [self.categories.get(x.get("category_id") or "", "(none)")  # type: ignore[attr-defined]
                     for x in (was, now)]
            out.append(f"changed category {names[0]} → {names[1]}")
        payload = now.get("payload") if isinstance(now.get("payload"), dict) else {}
        return out + _changes(self._parts(kind, was["payload"]), self._parts(kind, payload or {}))

    def _versioned(self, args: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        row, _pid = self._current(args.get("id"))  # type: ignore[attr-defined]
        if row is None:
            raise ValueError(self.not_found(args.get("id")))  # type: ignore[attr-defined]
        kind = self._kind(row)  # type: ignore[attr-defined]
        if kind in ("bundle", "template"):
            raise ValueError(f"{kind}s keep no earlier versions, only modules do; tell the user")
        return row, saved_versions(row)

    def _pick_version(self, args: dict[str, Any], row: dict[str, Any],
                      saved: list[dict[str, Any]]) -> tuple[int, dict[str, Any]]:
        n = args.get("n", 1)
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= len(saved):
            raise ValueError(f"{row.get('name')} has {len(saved)} earlier version(s), numbered "
                             f"1 (newest) to {len(saved)}" if saved else
                             f"{row.get('name')} has no earlier versions yet; tell the user")
        return n, saved[n - 1]

    def versions(self, args: dict[str, Any]) -> str:
        row, saved = self._versioned(args)
        name = f"{self._kind(row)} \"{row.get('name')}\" ({row['id']})"  # type: ignore[attr-defined]
        if not saved:
            return f"{name} has no earlier versions: it hasn't been saved over yet."
        one = args.get("n") is not None
        picked = [self._pick_version(args, row, saved)] if one else list(enumerate(saved, 1))
        cap = ONE_VERSION if one else PER_VERSION
        lines = [f"{name}, {len(saved)} earlier version(s). Under each: what changed from it "
                 "to now."]
        for n, was in picked:
            at = was["saved_at"][:16].replace("T", " ")
            lines.append(f"Version {n}, saved over on {at} UTC:")
            diff = self._since(self._kind(row), was, row)  # type: ignore[attr-defined]
            lines += [f"- {x}" for x in diff[:cap]] or ["- nothing: it reads the same now"]
            if len(diff) > cap:
                lines.append(f"- … {len(diff) - cap} more" + ("" if one else f" (n: {n})"))
        return "\n".join(lines)

    def restore_version(self, args: dict[str, Any]) -> dict[str, Any]:
        row, saved = self._versioned(args)
        n, was = self._pick_version(args, row, saved)
        only = str(args.get("only") or "all").strip().lower()
        if only not in ("all", "details", "content"):
            raise ValueError("only is details (name, description, tags, category) or content")
        kind = self._kind(row)  # type: ignore[attr-defined]
        now = row.get("payload") or {}
        body: dict[str, Any] = {}
        before: dict[str, Any] = {}
        if only != "content":
            for key, empty in (("name", ""), ("description", ""), ("tags", []),
                               ("category_id", None)):
                if (was.get(key) or empty) != (row.get(key) or empty) \
                        and (key != "name" or was.get(key)):
                    value = was.get(key) or empty
                    if key == "category_id" and value and value not in self.categories:  # type: ignore[attr-defined]
                        continue  # the category is gone
                    body[key] = copy.deepcopy(value)
                    before[key] = copy.deepcopy(row.get(key) or empty)
        if only != "details":
            old = {k: v for k, v in was["payload"].items() if k != "history"}
            if old != {k: v for k, v in now.items() if k != "history"}:
                body["payload"] = {**copy.deepcopy(old), "history": copy.deepcopy(now["history"])}
                before["payload"] = copy.deepcopy(now)
        if not body:
            raise ValueError(f"version {n} of {row.get('name')} is the same as it is now")
        # Said the way the card acts: from now back to that version.
        back = self._since(kind, {**row, "payload": now}, {
            **row, **body, "payload": body.get("payload", now)})
        when = was["saved_at"][:16].replace("T", " ")
        return {
            "title": f"Put back an earlier version of {row.get('name')}",
            "summary": f"the version saved over on {when} UTC"
                       + ("" if only == "all" else f", {only} only"),
            "preview": back[:ONE_VERSION], "warnings": [],
            "op": {"op": "update", "kind": "module", "type": kind, "id": row["id"],
                   "name": row.get("name"), "body": body, "before": before},
        }

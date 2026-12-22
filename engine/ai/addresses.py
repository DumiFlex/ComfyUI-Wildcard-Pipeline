"""Which servers the AI assistant may call.

ComfyUI has no login, so anything that can reach its port can change the
assistant's settings. If the settings could name any address, such a caller
could make ComfyUI send requests into the user's network and read what comes
back (SSRF). So an address has to be approved by the machine's owner, in a
place no route can write to:

1. Built in: the cloud providers, search engines and page reader this pack
   ships with, and this machine on the default ports of Ollama, LM Studio and
   llama.cpp (at the root or `/v1`).
2. The owner's list: the `WP_AI_ALLOWED_URLS` environment variable (commas or
   spaces between addresses) and ``ai-allowed-servers.txt`` next to
   ``ai.json`` (one address per line, `#` starts a comment). An entry
   approves that scheme, host and port, whatever the path.

Link-local and cloud metadata addresses are refused even when listed; the
client's resolver refuses names that lead to one (`wp_api/_ai_client.py`).

The check runs when an address is saved and again before each request, so an
address already in ``ai.json`` gets no pass. The list is read each time:
editing the file works without a restart. Nothing in this pack writes it.
"""
from __future__ import annotations

import ipaddress
import os
import re
import urllib.parse
from pathlib import Path

ALLOW_FILENAME = "ai-allowed-servers.txt"
ALLOW_ENV = "WP_AI_ALLOWED_URLS"
#: Larger than any real list; a bigger file isn't one.
_MAX_FILE = 64 * 1024
_LOOPBACK = ("localhost", "127.0.0.1", "::1")
#: Metadata services outside the link-local range (AWS over IPv6, Alibaba)
#: and the names cloud hosts give theirs.
_METADATA_IPS = frozenset({
    ipaddress.ip_address("fd00:ec2::254"), ipaddress.ip_address("100.100.100.200")})
_METADATA_NAMES = frozenset({"metadata", "metadata.google.internal", "instance-data",
                             "instance-data.ec2.internal"})


def origin(url: str) -> str:
    """`scheme://host:port` of an address, lowercased, default ports filled
    in; "" for no address."""
    try:
        parts = urllib.parse.urlsplit(url.strip())
        scheme = parts.scheme.lower()
        if scheme not in ("http", "https") or not parts.hostname:
            return ""
        port = parts.port or (443 if scheme == "https" else 80)
    except ValueError:
        return ""
    return f"{scheme}://{parts.hostname.lower()}:{port}"


def line_for(url: str) -> str:
    """The line that approves this address in the owner's list."""
    try:
        parts = urllib.parse.urlsplit(url.strip())
        host, port = (parts.hostname or "").lower(), parts.port
    except ValueError:
        return ""
    if ":" in host:
        host = f"[{host}]"
    return f"{parts.scheme.lower()}://{host}" + (f":{port}" if port else "")


def forbidden_ip(ip: str) -> bool:
    """Link-local or a cloud metadata service: never called."""
    try:
        addr = ipaddress.ip_address(ip.split("%", 1)[0])
    except ValueError:
        return False
    if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped:
        addr = addr.ipv4_mapped
    return addr.is_link_local or addr in _METADATA_IPS


def allow_file() -> Path:
    from engine.ai.config import config_path

    return config_path().parent / ALLOW_FILENAME


def _file_text() -> str:
    try:
        with open(allow_file(), "rb") as f:
            raw = f.read(_MAX_FILE + 1)
    except OSError:
        return ""
    # Only a plain text file counts. A library database moved onto this name
    # holds text a caller chose, but also NUL bytes.
    if len(raw) > _MAX_FILE or b"\0" in raw:
        return ""
    try:
        return raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        return ""


def owner_origins() -> set[str]:
    """What the machine's owner approved, from the file and the environment."""
    found = re.split(r"[,\s]+", os.environ.get(ALLOW_ENV, ""))
    found += [line.split("#", 1)[0] for line in _file_text().splitlines()]
    return {o for o in map(origin, found) if o}


def _built_in(url: str, org: str) -> bool:
    from engine.ai import config

    cloud = [p["base_url"] for p in config.PRESETS.values() if not p["local"]]
    cloud += [e["base_url"] for e in config.SEARCH_ENGINES.values()]
    cloud += [r["base_url"] for r in config.READERS.values()]
    if org in {origin(u) for u in cloud if u}:
        return True
    ports = {urllib.parse.urlsplit(p["base_url"]).port
             for p in config.PRESETS.values() if p["local"] and p["base_url"]}
    parts = urllib.parse.urlsplit(url.strip())
    return (parts.scheme.lower() == "http" and (parts.hostname or "").lower() in _LOOPBACK
            and parts.port in ports and parts.path.rstrip("/") in ("", "/v1"))


def refusal(url: str) -> str | None:
    """Why this server address may not be called, or None when it may."""
    org = origin(url)
    if not org:
        return "that isn't a server address"
    host = (urllib.parse.urlsplit(url.strip()).hostname or "").lower().rstrip(".")
    if host in _METADATA_NAMES or forbidden_ip(host):
        return (f"{line_for(url)} is a link-local or metadata address; the assistant never "
                "calls those")
    if _built_in(url, org) or org in owner_origins():
        return None
    return (f"{line_for(url)} isn't on your list of allowed servers. Add that address on its own "
            f"line to {allow_file()} (or to {ALLOW_ENV}), then try again")


def can_approve(url: str) -> bool:
    """Whether adding the address to the owner's list would let it through."""
    host = (urllib.parse.urlsplit(url.strip()).hostname or "").lower().rstrip(".")
    return bool(origin(url)) and host not in _METADATA_NAMES and not forbidden_ip(host)

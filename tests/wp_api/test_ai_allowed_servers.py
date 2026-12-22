"""The assistant only calls servers the machine's owner approved
(engine/ai/addresses.py): a caller of the local API can't point ComfyUI at
another machine and read the answer (SSRF)."""
from __future__ import annotations

import json
import sqlite3

import pytest
from aiohttp import web

from engine.ai import addresses
from engine.ai import config as ai_config
from wp_api import _ai_client, _ai_embed, _ai_search, _ai_web

_REAL = addresses.refusal


@pytest.fixture(autouse=True)
def _real_check(_isolated_ai, monkeypatch):
    monkeypatch.setattr(addresses, "refusal", _REAL)
    monkeypatch.delenv(addresses.ALLOW_ENV, raising=False)


@pytest.fixture
async def internal(aiohttp_server):
    """Something on the user's network that the assistant must not reach."""
    hits: list[str] = []

    async def answer(request):
        hits.append(f"{request.method} {request.path}")
        return web.json_response({"error": {"message": "internal-secret"}}, status=500)

    app = web.Application()
    app.router.add_route("*", "/{p:.*}", answer)
    server = await aiohttp_server(app)
    server.hits = hits
    return server


def _url(server, path=""):
    return f"http://127.0.0.1:{server.port}{path}"


def _allow(text: str) -> None:
    addresses.allow_file().write_text(text, encoding="utf-8")


# ── The attack the Registry flagged ──────────────────────────────────────

async def test_a_caller_cannot_point_comfyui_at_an_internal_service(wp_client, internal):
    for field in ("base_url", "embed_base_url", "search_url"):
        r = await wp_client.put("/wp/api/ai/config", json={
            "enabled": True, "provider": "custom", field: _url(internal, "/admin")})
        body = await r.json()
        assert r.status == 400 and body["blocked_server"] == _url(internal), field
    r = await wp_client.put("/wp/api/ai/config", json={
        "reader_engine": "crawl4ai", "reader_url": _url(internal)})
    assert r.status == 400
    r = await wp_client.post("/wp/api/ai/test")
    assert "internal-secret" not in await r.text()
    assert internal.hits == []


async def test_an_address_already_saved_is_not_called(wp_client, internal, monkeypatch):
    monkeypatch.setattr(addresses, "refusal", lambda url: None)
    ai_config.update({"enabled": True, "provider": "custom", "base_url": _url(internal, "/admin"),
                      "model": "m", "embed_model": "e", "embed_base_url": _url(internal, "/emb"),
                      "search_engine": "searxng", "search_url": _url(internal),
                      "reader_engine": "crawl4ai", "reader_url": _url(internal)})
    monkeypatch.setattr(addresses, "refusal", _REAL)

    view = await (await wp_client.get("/wp/api/ai/config")).json()
    assert view["blocked_servers"] == [_url(internal)]
    assert view["allowed_servers_file"].endswith("ai-allowed-servers.txt")

    result = await (await wp_client.post("/wp/api/ai/test")).json()
    assert result["ok"] is False and "list of allowed servers" in result["error"]
    cfg = ai_config.load_effective()
    with pytest.raises(_ai_client.AIError):
        await _ai_client.stream_request(cfg, "/chat/completions", body={}, on_obj=None)
    with pytest.raises(_ai_client.AIError):
        await _ai_embed.embed(cfg, ["x"])
    with pytest.raises(_ai_client.AIError):
        await _ai_search.search_rows(cfg, "x")
    for engine in ("crawl4ai", "firecrawl"):
        cfg["reader"]["engine"] = engine
        assert "list of allowed servers" in await _ai_web.read_page(cfg, "https://example.org/")
    assert internal.hits == []


async def test_the_owner_approves_a_server_without_a_restart(wp_client, internal):
    patch = {"enabled": True, "provider": "custom", "base_url": _url(internal, "/v1")}
    assert (await wp_client.put("/wp/api/ai/config", json=patch)).status == 400
    _allow(f"# mine\n{_url(internal)}  # llama.cpp\n")
    r = await wp_client.put("/wp/api/ai/config", json=patch)
    assert r.status == 200 and (await r.json())["blocked_servers"] == []
    await wp_client.post("/wp/api/ai/test")
    assert internal.hits == ["GET /v1/models"]


# ── What is allowed ──────────────────────────────────────────────────────

@pytest.mark.parametrize("url", [
    "https://api.anthropic.com", "https://api.openai.com/v1", "https://openrouter.ai/api/v1",
    "https://api.search.brave.com", "https://api.firecrawl.dev", "http://127.0.0.1:11434",
    "http://localhost:1234/v1", "http://[::1]:8080/v1/",
])
def test_built_in_servers_need_no_setup(url):
    assert addresses.refusal(url) is None


@pytest.mark.parametrize("url", [
    "http://127.0.0.1:8188", "http://127.0.0.1:8080/admin", "http://192.168.1.20:11434",
    "http://api.openai.com/v1", "https://api.openai.com:8443", "https://api.openai.com.evil.test",
    "http://127.0.0.2:1234", "http://2130706433:1234", "http://x:99999", "",
])
def test_everything_else_is_refused(url):
    assert addresses.refusal(url)


@pytest.mark.parametrize("url", [
    "http://169.254.169.254", "http://[fe80::1]:80", "http://[::ffff:169.254.169.254]",
    "http://metadata.google.internal", "http://100.100.100.200", "http://[fd00:ec2::254]",
])
def test_metadata_addresses_are_refused_even_when_listed(url):
    _allow(url)
    assert "link-local or metadata" in (addresses.refusal(url) or "")
    assert not addresses.can_approve(url)


async def test_a_listed_name_cannot_lead_to_a_metadata_address(monkeypatch):
    # The number form of 169.254.169.254: only the resolver sees what it is.
    url = "http://2852039166"
    monkeypatch.setenv(addresses.ALLOW_ENV, url)
    assert addresses.refusal(url) is None
    r = _ai_client._Resolver()
    with pytest.raises(OSError, match="link-local or metadata"):
        await r.resolve("2852039166", 80)
    await r.close()


def test_the_environment_list(monkeypatch):
    monkeypatch.setenv(addresses.ALLOW_ENV, "http://nas:11434/, https://llm.example.com http://[::1]:9")
    for ok in ("http://NAS:11434/v1", "https://llm.example.com/api", "http://[::1]:9"):
        assert addresses.refusal(ok) is None
    assert addresses.refusal("http://nas:11435")
    assert addresses.refusal("http://llm.example.com")
    assert addresses.line_for("http://[::1]:9/v1") == "http://[::1]:9"


def test_only_a_plain_text_file_counts(tmp_path):
    """A library moved onto the list's name holds text a caller chose."""
    line = "\nhttp://10.0.0.9:80\n"
    db = sqlite3.connect(addresses.allow_file())
    db.execute("create table t (v text)")
    db.execute("insert into t values (?)", (line * 50,))
    db.commit()
    db.close()
    assert line.encode() in addresses.allow_file().read_bytes()
    assert addresses.owner_origins() == set()
    addresses.allow_file().write_bytes(b"\xef\xbb\xbfhttp://10.0.0.9:80\r\n")
    assert addresses.owner_origins() == {"http://10.0.0.9:80"}


def test_the_key_and_other_settings_survive_a_refusal():
    ai_config.update({"provider": "lmstudio", "model": "m1"})
    with pytest.raises(ai_config.BlockedAddress):
        ai_config.update({"model": "m2", "base_url": "http://10.0.0.9"})
    saved = json.loads(ai_config.config_path().read_text())
    assert saved["providers"]["lmstudio"]["model"] == "m1"
    assert saved["providers"]["lmstudio"]["base_url"] == ""

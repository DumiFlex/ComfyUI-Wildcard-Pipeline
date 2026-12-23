# Network access

Wildcard Pipeline runs offline. Generating prompts, the canvas nodes and the
library manager never touch the network. These are the only outbound requests
it makes:

| What | When | Where to |
| --- | --- | --- |
| Update check | When the manager opens (turn off under Settings → Updates), or when you click **Check now** | GitHub releases API |
| Community tab | Only when you open the **Community** page in the manager. The page runs in a sandboxed frame from the community site, so its code never runs inside ComfyUI, and your community sign-in is stored by that site, not by ComfyUI | `wp.dumiflex.dev` |
| Assistant: community search | Only when the assistant asks and you allow it (once, or for the chat). Your browser sends the search words, or the address of the pack to read, without your account | `wp.dumiflex.dev` |
| AI assistant | Only after you turn it on under Settings → AI assistant, and then only when you test the connection, refresh the model list or ask it to draft or change something | The server you set there: your own Ollama, LM Studio or llama.cpp on this PC, or the Claude or OpenAI API |
| AI web search | Only after you pick a search engine under Settings → AI assistant → Web search, and then only for a search you allow (or every search, if you turned on **Don't ask before web calls**) | The engine you picked: your own SearXNG, or Brave Search, Tavily or Kagi with your key |
| AI page reading | Only with web search set up, for one link a search you allowed returned, after you allow the read (Settings → AI assistant → Read result pages; Off stops it) | That page (built in, public addresses only), or your Crawl4AI / Firecrawl server, which fetches it |
| AI Danbooru lookup | Only after you turn on **Danbooru tag lookup**, and then only for a lookup you allow | `danbooru.donmai.us`, read-only JSON for one tag (tag, alias, implications, wiki, related tags), one request a second, never posts or images |
| Booru tag list for value autocomplete | Only when you click **Download** under Settings → Tag autocomplete | `github.com` → `objects.githubusercontent.com`, our own release asset |

Delete the downloaded tag file and the autocomplete feature simply turns off.

The AI assistant is off by default. With a local server (Ollama, LM Studio,
llama.cpp) nothing leaves your PC. With Claude or OpenAI, the text you ask
about is sent to that provider under your own account: your request, the
wildcard's name, its existing options and tags, and for rules the wildcards
involved. Writing derivation rules also sends the list of variables your
library sets, with the first options of each wildcard, so the model can use
their names. Describe sends what the item holds and the tags your library uses;
Organize sends that for every selected item, plus your category names.
The chat sends a list of your library's items (names, types and variables),
the conversation so far, the items and docs pages the assistant reads to
answer, and a short note of what your page shows (the open editor's item with
its unsaved changes, a list's filters and selection, the Test Runner's last
results, the Pack builder's plan).
When you ask about the workflow open on the canvas, the chat also sends what its
WP nodes hold and roll and the names of the nodes wired to them; nothing typed
in other nodes, no notes and no images. An online model asks you first (Allow
once, Allow for this chat, Deny).
**Make a version** in a bundle's editor sends your request and the bundle's
texts, with those of the wildcards it points at and the template that prints it.
The pack builder sends your description, a sample prompt if you gave one, a
short summary of your library's conventions (option style, the tags and
variables you use, standing negatives in your templates, and the names, variables
and tags of wildcards it could reuse) and, for each item it builds, what the
pack has built so far.
A follow-up (Refine) sends that conversation's earlier requests and answers
again; nothing is stored between requests.

## How the AI assistant is locked down

The model calls come from ComfyUI's Python side, so the key never reaches the
browser:

- **The key is write-only.** It is saved in `ai.json` in ComfyUI's user
  directory (readable only by you on Linux and macOS) or read from
  `WP_AI_API_KEY` / `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`. No route returns
  it; Settings only shows whether one is set.
- **Callers can't choose the address.** Requests carry a task, never a URL.
  The address comes from your saved settings, must be a plain `http(s)`
  address with no user name, password, query or fragment, and must be one you
  allowed (see [Allowed servers](#allowed-servers)).
- **Nothing is saved for you.** Drafts come back to the editor, and only your
  own **Save** writes them to the library. A chat change to the item open in
  an editor goes into that editor, to keep with Save. Organize and other chat
  changes are saved only when you press **Apply**, through the same API the editors use,
  and a pack only when you press **Install** (one import, one undo).
- **Size caps both ways.** Requests are capped at 512 KB and replies at 4 MB
  while streaming, at most two model calls run at once, and upstream error
  bodies are cut to a short message.
- **Local servers skip your proxy.** Requests to `localhost` / `127.0.0.1`
  ignore `HTTP(S)_PROXY`, since a proxy can't reach your own PC; cloud
  providers still go through it.

Because ComfyUI has no login, anyone who can reach its port can use the
assistant while it is on, which spends your credits on a paid provider. Keep
it off on a ComfyUI you expose to other people.

The reasoning is kept next to the code in
[`wp_api/_ai_client.py`](../wp_api/_ai_client.py), with tests in
[`tests/wp_api/test_ai_api.py`](../tests/wp_api/test_ai_api.py).

## Allowed servers

The model server, embedding server, SearXNG and page reader addresses can be
changed by anyone who can reach ComfyUI's port, because ComfyUI has no login.
So the assistant only calls addresses approved in a place no request can
change. These work without any setup:

- the built-in services: Claude, OpenAI, OpenRouter, Brave Search, Tavily,
  Kagi and Firecrawl, over https
- this PC (`localhost`, `127.0.0.1`, `[::1]`) on the default ports of Ollama
  (11434), LM Studio (1234) and llama.cpp (8080), at the root or `/v1`

Anything else, such as another port or a second PC, goes on your list:

- `ai-allowed-servers.txt` next to `ai.json`, in the `wildcard-pipeline`
  folder of ComfyUI's user directory. One address per line, `#` starts a
  comment. Changes count at once.
- or the `WP_AI_ALLOWED_URLS` environment variable, with commas between
  addresses, set before ComfyUI starts.

```text
# my other PC
http://192.168.1.20:11434
http://127.0.0.1:18080
```

An entry allows that scheme, host and port. The check runs when an address is
saved and again before every request, so an address saved earlier isn't called
until it is on the list. Link-local and cloud metadata addresses
(`169.254.x.x`, `metadata.google.internal`) are refused even when listed, also
when a listed name leads to one. Redirects are never followed. Nothing in this
pack writes the file; Settings only shows the line to add.

The code is [`engine/ai/addresses.py`](../engine/ai/addresses.py), with tests
in [`tests/wp_api/test_ai_allowed_servers.py`](../tests/wp_api/test_ai_allowed_servers.py).

## How the AI's web tools are locked down

Web search, page reading and the Danbooru lookup are each off until you set
them up, and each call shows you what it will send first (Allow once, Allow
for this chat, Deny). **Don't ask before web calls** skips that card; it is
off by default and the choice is yours. What stays fixed whatever you choose:

- **Keys stay with their host.** A search engine, Firecrawl or Crawl4AI key
  is only sent to the address it was saved for, like the model key.
- **No redirects** for model and search requests; the page reader follows
  at most three, each one checked.
- **Pages from searches only.** The chat can only ask to read a link one of
  its own allowed searches returned in that chat.
- **Never your own network.** The built-in reader refuses `localhost`, LAN,
  link-local and other private addresses, checked again when it connects, so
  a page can't point it at your router or another service on your PC.
- **Text, not instructions.** Snippets, page text (cut to a few thousand
  characters, HTML and plain text only) and Danbooru answers are handed to
  the model as data from the internet, with hidden characters removed.
- **Danbooru is asked gently.** One request a second with a User-Agent that
  names this extension, tags and wiki pages only.

The reasoning is kept next to the code in
[`wp_api/_ai_web.py`](../wp_api/_ai_web.py) and
[`wp_api/_ai_search.py`](../wp_api/_ai_search.py), with tests in
[`tests/wp_api/test_ai_web_reads.py`](../tests/wp_api/test_ai_web_reads.py).

## How the tag-list download is locked down

ComfyUI serves its API without authentication, so the download endpoint is
built with nothing a caller can steer:

- **The URL is a constant.** There is no URL parameter (the request body is
  ignored), so it cannot be pointed at your internal network or a cloud
  metadata address.
- **Redirects are checked at every hop** against a fixed host list, because
  GitHub serves release assets via a CDN. A redirect anywhere else is refused
  mid-chain.
- **The destination is computed server-side** from ComfyUI's user directory
  plus a fixed filename. No caller input reaches the path, and a symlink
  sitting at that path is refused rather than followed.
- **The response is size-capped while streaming**, so a hostile or corrupted
  reply cannot fill your disk. `Content-Length` is checked but never trusted
  alone.
- **One download at a time**, so the endpoint cannot be used to start many
  large fetches at once.
- **The file is parsed before it replaces anything.** A reply that is not a
  readable tag list leaves your existing one untouched, and the final move is
  atomic.

The reasoning is kept next to the code in
[`wp_api/_tag_download.py`](../wp_api/_tag_download.py), and each restriction
has a test in
[`tests/wp_api/test_tag_download.py`](../tests/wp_api/test_tag_download.py).

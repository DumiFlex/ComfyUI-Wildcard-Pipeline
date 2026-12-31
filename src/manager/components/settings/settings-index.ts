/**
 * The Settings page's sections and a flat, searchable list of every setting.
 *
 * Search matches `label`, `hint` and `keywords`; a hit links to
 * `/settings/<section>#<key>`, where the row with that `settingKey` scrolls
 * into view and flashes. Keep an entry here for every SettingRow so search
 * can find it (`settings-index.test.ts` checks each section's rows are listed).
 */
import { CANVAS_SETTINGS } from "../../../extension/settings-catalog";

export type SectionId =
  | "general" | "appearance" | "editing" | "autocomplete"
  | "canvas" | "test-runner" | "ai" | "mascots" | "library" | "advanced" | "about";

export interface SectionDef { id: SectionId; label: string; icon: string; blurb: string }

export const SECTIONS: SectionDef[] = [
  { id: "general", label: "General", icon: "pi-info-circle", blurb: "Updates, what's new and privacy." },
  { id: "appearance", label: "Appearance", icon: "pi-palette", blurb: "How the manager looks on this device." },
  { id: "editing", label: "Editing", icon: "pi-pencil", blurb: "How the module editors behave." },
  { id: "autocomplete", label: "Autocomplete", icon: "pi-bolt", blurb: "Suggestions while you type option values." },
  { id: "canvas", label: "Canvas", icon: "pi-sitemap", blurb: "The nodes on the ComfyUI canvas, and how runs resolve." },
  { id: "test-runner", label: "Test Runner", icon: "pi-play", blurb: "What a new Test Runner scenario starts with." },
  { id: "ai", label: "AI assistant", icon: "pi-microchip-ai", blurb: "Use your own model (Claude, OpenAI or a local server) to draft modules." },
  { id: "mascots", label: "Mascots", icon: "pi-face-smile", blurb: "Pixel characters that keep you company in the manager." },
  { id: "library", label: "Library & data", icon: "pi-database", blurb: "Your module database, backups and maintenance." },
  { id: "advanced", label: "Advanced", icon: "pi-cog", blurb: "Move settings between machines, start over, or open the component kit." },
  { id: "about", label: "About", icon: "pi-heart", blurb: "Version, who makes Wildcard Pipeline, and how to support it." },
];

export interface SettingEntry {
  key: string;
  section: SectionId;
  label: string;
  hint: string;
  keywords?: string;
}

const STATIC_ENTRIES: SettingEntry[] = [
  { key: "check-on-launch", section: "general", label: "Check for updates on launch", hint: "Look for a newer release when the manager opens.", keywords: "update release" },
  { key: "check-now", section: "general", label: "Check for updates now", hint: "Ask GitHub for the latest release.", keywords: "update release" },
  { key: "whats-new", section: "general", label: "Open What's new after an update", hint: "Show the release notes once, the first time the manager opens on a new version.", keywords: "changelog release notes" },
  { key: "usage-stats", section: "general", label: "Share anonymous usage stats", hint: "Let the Community tab count page views, installs and publishes on the community site.", keywords: "privacy telemetry analytics tracking community" },

  { key: "colours", section: "appearance", label: "Colours", hint: "The colour theme: Orbit, Native, Nebula, Tide, Ember, High contrast or your ComfyUI palette.", keywords: "theme palette colors color scheme high contrast native nebula tide ember orbit comfyui comfy palette nord solarized" },
  { key: "look", section: "appearance", label: "Look", hint: "Corners, type, borders and selection: Orbit, Crisp, Soft, Terminal, Editorial, Compact or TUI.", keywords: "style shape font serif mono rounded square tui terminal editorial compact soft crisp" },
  { key: "theme", section: "appearance", label: "Mode", hint: "Dark, light, or follow the system.", keywords: "dark light mode color scheme theme" },
  { key: "accent", section: "appearance", label: "Accent color", hint: "The highlight color used for buttons, links and selection. Theme's own follows the colour theme.", keywords: "colour palette theme own indigo violet purple custom hex" },
  { key: "density", section: "appearance", label: "Density", hint: "Spacing and control height across the manager.", keywords: "compact cozy comfortable spacing size" },
  { key: "sidebar", section: "appearance", label: "Sidebar", hint: "Show the navigation with labels, or as icons only.", keywords: "collapse navigation" },
  { key: "start-page", section: "appearance", label: "Start page", hint: "What the manager opens to.", keywords: "home dashboard landing last page" },
  { key: "motion", section: "appearance", label: "Reduce motion", hint: "Turn animations and transitions off in the manager.", keywords: "animation accessibility a11y" },

  { key: "editor-details", section: "editing", label: "Details at the top", hint: "Start name, category, tags and description folded to one line, or open, in every editor.", keywords: "identity collapse collapsed fold compact description" },
  { key: "keep-empty-groups", section: "editing", label: "Keep empty tag groups", hint: "Keep a tag group with no tags when saving a wildcard.", keywords: "axis subcategory" },
  { key: "subcat-panel", section: "editing", label: "Sub-categories panel", hint: "Whether the sub-categories panel opens on its own in the wildcard editor.", keywords: "axes groups" },

  { key: "ac-tags", section: "autocomplete", label: "Booru tags", hint: "Danbooru tag names while you type option values.", keywords: "danbooru tag list csv download canvas comfyui manager" },
  { key: "ac-lora", section: "autocomplete", label: "LoRAs", hint: "Installed LoRA files, inserted whole as <lora:path:1.0>, after a typed < or <lora: too.", keywords: "lora model canvas comfyui manager bracket" },
  { key: "ac-embedding", section: "autocomplete", label: "Embeddings", hint: "Installed embedding files, inserted as embedding:path.", keywords: "embedding textual inversion canvas comfyui manager" },
  { key: "ac-spaces", section: "autocomplete", label: "Write tags with spaces", hint: "Picked tags use spaces instead of underscores.", keywords: "underscore space canvas comfyui manager" },
  { key: "ac-escape", section: "autocomplete", label: "Escape brackets in tags", hint: "Picked tags write ( and ) as \\( and \\).", keywords: "bracket parenthesis escape weight canvas comfyui manager" },
  { key: "ac-separator", section: "autocomplete", label: "Append \", \" after a pick", hint: "Follow each completion with a comma and a space.", keywords: "comma separator" },
  { key: "ac-max", section: "autocomplete", label: "Max suggestions", hint: "How many tag suggestions the popup lists.", keywords: "limit rows popup" },
  { key: "ac-min", section: "autocomplete", label: "Minimum characters", hint: "Letters typed before tag suggestions appear.", keywords: "threshold popup" },

  { key: "ref-depth", section: "canvas", label: "Ref recursion limit", hint: "How deep nested @{uuid} references resolve when a workflow runs.", keywords: "nested reference depth recursion wildcard" },

  { key: "tr-mode", section: "test-runner", label: "Seed mode", hint: "Consecutive seeds, or a fresh random set on every run.", keywords: "seed random range" },
  { key: "tr-from", section: "test-runner", label: "First seed", hint: "Where a consecutive range starts.", keywords: "seed fixed start" },
  { key: "tr-count", section: "test-runner", label: "Number of seeds", hint: "How many prompts a run makes.", keywords: "samples count runs" },

  { key: "ai-enabled", section: "ai", label: "Turn on the AI assistant", hint: "Adds the AI tools (editor panels, Describe, Organize, the chat and the Pack builder), using a model you already have.", keywords: "llm claude openai ollama lm studio llama gpt assistant" },
  { key: "ai-provider", section: "ai", label: "Provider", hint: "Who runs the model.", keywords: "claude anthropic openai ollama lm studio llama.cpp local cloud" },
  { key: "ai-address", section: "ai", label: "Server address", hint: "Where the model server answers.", keywords: "url base endpoint host port" },
  { key: "ai-key", section: "ai", label: "API key", hint: "Saved on the ComfyUI machine and never shown again.", keywords: "token secret credential" },
  { key: "ai-model", section: "ai", label: "Model", hint: "Which model the assistant uses.", keywords: "llm qwen gemma claude gpt" },
  { key: "ai-model-size", section: "ai", label: "Model size", hint: "How much the assistant asks of the model: shorter instructions for small ones.", keywords: "small medium large parameters 12b 27b profile per model per provider saved" },
  { key: "ai-context", section: "ai", label: "Most context to use", hint: "Automatic reads the context from the model; or pick a size in tokens (at least 16k).", keywords: "num_ctx context window tokens ollama memory vram auto automatic detect detected loaded" },
  { key: "ai-unload", section: "ai", label: "Unload the model after", hint: "Free the GPU for ComfyUI after a short idle.", keywords: "vram gpu keep alive ttl memory" },
  { key: "ai-thinking", section: "ai", label: "Thinking", hint: "Let a thinking model reason first, ask it to answer straight away, or pick how much it reasons. Shows only what the chosen model takes.", keywords: "reasoning think effort level on off low medium high xhigh extra max qwen deepseek r1 claude gpt openrouter lm studio cut off output limit slow per model per provider saved stuck by hand manual levels reasoning_effort chat_template_kwargs enable_thinking deepseek harness wrong detected" },
  { key: "ai-embed-key", section: "ai", label: "Embedding server key", hint: "A key for an embedding server other than the chat's, sent only there.", keywords: "embeddings api key token openai" },
  { key: "ai-choose-first", section: "ai", label: "Choose the tool first", hint: "Small and medium local models name the tool, then write only its arguments.", keywords: "tools small model json choose fill experiment advanced" },
  { key: "ai-parallel", section: "ai", label: "Requests at once", hint: "How many pack items the model writes at the same time. Automatic asks the server.", keywords: "parallel concurrent slots speed faster pack builder basalt llama.cpp lm studio advanced" },
  { key: "ai-lean-prompt", section: "ai", label: "Short tool list", hint: "Small local models get one line per tool; each tool's full description comes when a step first offers it.", keywords: "tools small model json lean prompt short context tokens advanced" },
  { key: "ai-debug-log", section: "ai", label: "Debug log", hint: "Record every AI request (prompt, reply, thinking, tool calls, tokens) and copy it from the top bar.", keywords: "debug log trace prompt reply raw request copy tokens troubleshoot bug" },
  { key: "ai-sampling", section: "ai", label: "Sampling", hint: "Optional temperature, top K, top P, min P, repeat and presence penalty sent with each request; empty uses the server's own setting.", keywords: "samplers sampling top_k top_p min_p repeat repetition presence penalty temperature qwen lm studio ollama llama.cpp openrouter advanced" },
  { key: "ai-reset", section: "ai", label: "Reset to recommended", hint: "Puts every AI choice back to its recommended value; keeps provider, keys and models.", keywords: "reset defaults recommended restore settings" },
  { key: "ai-tool-format", section: "ai", label: "Tool format", hint: "How the chat calls its tools: native tool calls or the JSON step format.", keywords: "tools function calling json native advanced" },
  { key: "ai-embed-model", section: "ai", label: "Embedding model", hint: "Meaning search: lets the chat find items by what they mean, not only their words. Off when empty.", keywords: "embeddings vector semantic meaning search nomic embeddinggemma rag retrieval" },
  { key: "ai-embed-api", section: "ai", label: "Embedding server type", hint: "Ollama or OpenAI-compatible, for an embedding server other than the chat's.", keywords: "embeddings api ollama openai lm studio voyage openrouter" },
  { key: "ai-embed-address", section: "ai", label: "Embedding server", hint: "Where the embedding model runs, when it isn't the chat's server. Its models are listed from there.", keywords: "embeddings url llama.cpp address openai ollama openrouter voyage lm studio auto-evict" },
  { key: "ai-index", section: "ai", label: "Library index", hint: "The chat's search index of your library. Rebuild it if search seems off.", keywords: "index fts search rebuild vectors retrieval" },
  { key: "ai-explain-chip", section: "ai", label: "Show Explain on selected text", hint: "A small Explain / Ask bar over text you select; Ctrl+Shift+X explains it without the bar.", keywords: "ai assistant chat selection highlight explain ask toolbar shortcut" },
  { key: "ai-chat-show-thinking", section: "ai", label: "Show thinking", hint: "Show or hide what a thinking model reasoned, in the chat.", keywords: "ai assistant chat thinking reasoning hide show" },
  { key: "ai-chat-show-notes", section: "ai", label: "Show working notes", hint: "Show or hide the text the model writes between steps.", keywords: "ai assistant chat working note hide show" },
  { key: "ai-chat-detail", section: "ai", label: "Work details", hint: "How much of the work behind each chat answer shows: Compact, Standard, Detailed or Verbose.", keywords: "ai assistant chat work details steps groups fold collapse activity compact verbose detailed thinking" },
  { key: "ai-chat-show-steps", section: "ai", label: "Show what it did", hint: "Show or hide the lines listing what the assistant read, searched and ran.", keywords: "ai assistant chat steps tools read docs search hide show only messages" },
  { key: "ai-library-note", section: "ai", label: "About my library", hint: "A short note every chat, Draft with AI and Pack builder request reads. Suggest drafts one from your library.", keywords: "ai assistant custom instructions note about my library memory rules style naming preferences system prompt suggest" },
  { key: "ai-request-language", section: "ai", label: "Language you write in", hint: "Read messages in another language into English for the assistant's checks.", keywords: "ai assistant chat language german japanese spanish french english translate other languages multilingual" },
  { key: "ai-chat-type-out", section: "ai", label: "Type out replies", hint: "Show the reply word by word as the model writes it, or all at once when it is done.", keywords: "ai assistant chat stream streaming typing live word by word at once" },
  { key: "ai-done-notify", section: "ai", label: "Notify when AI work finishes", hint: "A system notification when the chat answers or a Pack Builder job ends while this tab is in the background.", keywords: "ai assistant chat pack builder notification notify desktop alert done finished background tab" },
  { key: "ai-allow-delete", section: "ai", label: "Let the assistant delete items", hint: "Lets the chat propose deleting items, categories and tags. Each delete still needs your confirm, and Undo brings it back.", keywords: "ai assistant chat delete remove permission allow" },
  { key: "ai-auto-apply", section: "ai", label: "Apply small changes automatically", hint: "Descriptions, tags and categories from the chat apply without a click, with Undo.", keywords: "ai assistant chat auto apply automatic permission trust" },
  { key: "ai-search-engine", section: "ai", label: "Web search", hint: "Let the chat search the web with SearXNG, Brave, Tavily or Kagi. Every search asks you first.", keywords: "internet web search searxng brave tavily kagi lookup" },
  { key: "ai-search-url", section: "ai", label: "SearXNG address", hint: "Your SearXNG server, with JSON output turned on.", keywords: "searxng url address json" },
  { key: "ai-search-key", section: "ai", label: "Search engine key", hint: "The Brave, Tavily or Kagi key, sent only to that engine.", keywords: "api key brave tavily kagi token" },
  { key: "ai-reader", section: "ai", label: "Read result pages", hint: "Let the chat read one page its search returned, after you allow it: built in, or your Crawl4AI or Firecrawl server.", keywords: "read page fetch crawl4ai firecrawl scrape article url" },
  { key: "ai-reader-url", section: "ai", label: "Page reader address", hint: "Your Crawl4AI or Firecrawl server.", keywords: "crawl4ai firecrawl url address" },
  { key: "ai-reader-key", section: "ai", label: "Page reader key", hint: "The Firecrawl key or Crawl4AI token, sent only to that server.", keywords: "firecrawl crawl4ai api key token" },
  { key: "ai-danbooru", section: "ai", label: "Danbooru tag lookup", hint: "Let the chat look a tag up on Danbooru: wiki, aliases, implications and related tags. Each lookup asks first.", keywords: "danbooru tag wiki alias implication related booru" },
  { key: "ai-web-always", section: "ai", label: "Don't ask before web calls", hint: "Run web searches, page reads and Danbooru lookups without the Allow card.", keywords: "allow approve ask permission web search always" },
  { key: "ai-test", section: "ai", label: "Test connection", hint: "Check the server answers and the model returns JSON, and see how much context a chat takes before you type.", keywords: "check ping prefix tokens context" },
  { key: "mascots-on", section: "mascots", label: "Show mascots", hint: "Small pixel characters that walk around the manager.", keywords: "mascot pixel pet rollo chameleon salty cobble wizard character companion fun turn off" },
  { key: "mascots-size", section: "mascots", label: "Mascot size", hint: "How big they are drawn.", keywords: "mascot pet small large huge scale" },
  { key: "mascots-own", section: "mascots", label: "Add a mascot", hint: "Bring in one that somebody made, or your own: a .mascot file, a Codex pet or an Aseprite sheet.", keywords: "mascot pet custom import upload file own codex aseprite make" },
  { key: "mascots-unlocked", section: "mascots", label: "Open everything now", hint: "Every mascot, colour, outfit and snack is open. Off, you begin with one and the rest comes with the levels.", keywords: "mascot pet unlock level first starter choose colour color hat outfit costume" },
  { key: "mascots-season", section: "mascots", label: "Dress for the season", hint: "Santa hats over Christmas and scarves in winter, unless you picked an outfit yourself.", keywords: "mascot pet christmas santa hat holiday" },
  { key: "mascots-places", section: "mascots", label: "Where they may go", hint: "Cards and tables, the bottom of the window, the assistant's box and messages, under the top bar.", keywords: "mascot pet roam place floor ceiling hang" },
  { key: "mascots-wander", section: "mascots", label: "How much they wander", hint: "How far they stroll, and how often.", keywords: "mascot pet roam walk stay" },
  { key: "mascots-side", section: "mascots", label: "Home side", hint: "Where they rest.", keywords: "mascot pet left right middle corner" },
  { key: "mascots-home", section: "mascots", label: "Everybody back home", hint: "After you dragged them around.", keywords: "mascot pet send home reset spot place" },
  { key: "mascots-sleep", section: "mascots", label: "Fall asleep after", hint: "How long nothing happens before they doze off.", keywords: "mascot pet sleep idle" },
  { key: "mascots-things", section: "mascots", label: "Things lying around", hint: "How many finds they bring you.", keywords: "mascot pet objects items props bring" },
  { key: "mascots-tidy", section: "mascots", label: "Tidied up after", hint: "They take back what nobody plays with.", keywords: "mascot pet objects clean" },
  { key: "mascots-helpers", section: "mascots", label: "Little helpers", hint: "Small ones that show up while the Pack Builder writes several items at once.", keywords: "mascot pet subagents pack builder little" },
  { key: "mascots-surprises", section: "mascots", label: "Secrets happen", hint: "How often a secret happens on its own.", keywords: "mascot pet easter egg secret surprises" },
  { key: "mascots-shake", section: "mascots", label: "Shake the page", hint: "When something heavy lands, the page jumps too.", keywords: "mascot pet quake boulder drop motion" },
  { key: "mascots-snacks", section: "mascots", label: "Earn snacks", hint: "A snack for every save, to feed them with.", keywords: "mascot pet feed food" },
  { key: "mascots-hunger", section: "mascots", label: "Get peckish now and then", hint: "They daydream about food now and then.", keywords: "mascot pet hungry food" },
  { key: "mascots-quiet", section: "mascots", label: "Quiet mode", hint: "Calm them down, or send them away for a while.", keywords: "mascot pet hide peek still calm" },
  { key: "mascots-typing", section: "mascots", label: "Hold still while I type", hint: "No walking or tricks until you pause.", keywords: "mascot pet typing distract" },
  { key: "mascots-hours", section: "mascots", label: "Quiet hours", hint: "Between these times they only peek over the edge.", keywords: "mascot pet time night schedule" },
  { key: "mascots-bubbles", section: "mascots", label: "Speech bubbles", hint: "News, secrets and snacks they tell you about.", keywords: "mascot pet talk text" },
  { key: "mascots-coins", section: "mascots", label: "Coins", hint: "Buy colours, hats and costumes.", keywords: "mascot pet purse price rarity shop" },
  { key: "mascots-volume", section: "mascots", label: "Volume", hint: "How loud the mascots are. All the way down is off.", keywords: "mascot pet audio sound sounds loud noise mute off" },
  { key: "mascots-ears", section: "mascots", label: "Stereo or single", hint: "Hear the mascots from the side they are on, or the same in both ears.", keywords: "mascot pet audio sound mono ear headphones" },
  { key: "mascots-eyes", section: "mascots", label: "Look at the pointer", hint: "They watch where you go.", keywords: "mascot pet mouse cursor look" },
  { key: "mascots-company", section: "mascots", label: "Keep me company while I type", hint: "They sit down and look at where you write.", keywords: "mascot pet typing write company sit" },
  { key: "mascots-through", section: "mascots", label: "Clicks go through them", hint: "They are only to look at.", keywords: "mascot pet click ignore pointer" },
  { key: "mascots-reset", section: "mascots", label: "Reset mascot settings", hint: "Back to how they came. Mascots and progress stay.", keywords: "mascot pet default" },
  { key: "mascots-restart", section: "mascots", label: "Start over", hint: "Levels, snacks, secrets and achievements go back to the beginning.", keywords: "mascot pet reset level progress clear" },

  { key: "db-summary", section: "library", label: "Database", hint: "File, size and what is in it.", keywords: "sqlite file size rows" },
  { key: "backups-auto", section: "library", label: "Automatic backups", hint: "Copy the database before every migration and once a day.", keywords: "backup restore snapshot" },
  { key: "backups-keep", section: "library", label: "Backups to keep", hint: "The newest backups are kept, manual ones too; pinned ones are never deleted.", keywords: "backup retention pin bookmark prune" },
  { key: "backups-list", section: "library", label: "Backups", hint: "Back up now, pin, restore, or delete a backup.", keywords: "backup restore pin bookmark keep" },
  { key: "db-location", section: "library", label: "Database location", hint: "Where the database file lives.", keywords: "path move copy user global root" },
  { key: "db-maintenance", section: "library", label: "Maintenance", hint: "Vacuum, integrity check, analyze, re-run migrations.", keywords: "vacuum integrity analyze migrations schema" },

  { key: "export-settings", section: "advanced", label: "Export settings", hint: "Save every preference to a JSON file.", keywords: "backup transfer json" },
  { key: "import-settings", section: "advanced", label: "Import settings", hint: "Load a settings file from another machine.", keywords: "restore transfer json" },
  { key: "component-kit", section: "advanced", label: "Component kit", hint: "Every shared control with when to use it, on the kit site, plus the pieces only the extension has. For people building the extension.", keywords: "kit wp-kit site components design system buttons inputs tokens colours contributors developers ui" },
  { key: "reset-prefs", section: "advanced", label: "Reset browser preferences", hint: "Clear this device's preferences. Your library is untouched.", keywords: "reset clear localstorage" },

  { key: "about", section: "about", label: "Wildcard Pipeline", hint: "Version, license and source repository.", keywords: "version license github about" },
  { key: "support", section: "about", label: "Support the project", hint: "Sponsor on GitHub, tip on Ko-fi or send a PayPal donation.", keywords: "donate donation sponsor ko-fi kofi coffee paypal tip money help" },
  { key: "help-out", section: "about", label: "Other ways to help", hint: "Star the repo, join the Discord, share your modules.", keywords: "star discord community contribute" },
];

const CANVAS_ENTRIES: SettingEntry[] = CANVAS_SETTINGS.map((s) => ({
  key: `canvas-${s.id.split(".").pop() ?? s.id}`,
  section: "canvas" as const,
  label: s.name,
  hint: s.tooltip,
  keywords: "canvas node comfyui",
}));

export const SETTING_ENTRIES: SettingEntry[] = [...STATIC_ENTRIES, ...CANVAS_ENTRIES];

/** Row anchor for a canvas setting id. */
export function canvasKey(id: string): string {
  return `canvas-${id.split(".").pop() ?? id}`;
}

export function isSectionId(v: unknown): v is SectionId {
  return typeof v === "string" && SECTIONS.some((s) => s.id === v);
}

/** Entries matching every word of `query`, best (label) matches first. */
export function searchSettings(query: string): SettingEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const scored: Array<{ e: SettingEntry; score: number }> = [];
  for (const e of SETTING_ENTRIES) {
    const label = e.label.toLowerCase();
    const rest = `${e.hint} ${e.keywords ?? ""}`.toLowerCase();
    if (!words.every((w) => label.includes(w) || rest.includes(w))) continue;
    const score = words.filter((w) => label.includes(w)).length;
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.e);
}

# Wildcard Pipeline for ComfyUI

<p align="center">
  <img src="docs/marketing/fox-hero-repicked.jpg" alt="Wildcard Pipeline: Randomize what you want. Control what matters. Three original fox illustrations from ComfyUI: a lantern-lit autumn path, an aurora-lit meadow, and a spring orchard." width="100%" />
</p>

<p align="center">
  <strong>Intelligent wildcards, a visual prompt library, and workflow automation — all inside ComfyUI.</strong>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#ready-to-use-workflows">Try a workflow</a> ·
  <a href="https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki">Documentation</a> ·
  <a href="https://www.youtube.com/playlist?list=PLL3gpkYlX_Lk">Video tutorials</a> ·
  <a href="https://wp.dumiflex.dev/?utm_source=github&amp;utm_medium=readme">Community library</a> ·
  <a href="https://discord.gg/BFYR9WQdVR">Discord</a>
</p>

<p align="center">
  <a href="https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/DumiFlex/ComfyUI-Wildcard-Pipeline?logo=github&logoColor=white"></a>
  <a href="https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/DumiFlex/ComfyUI-Wildcard-Pipeline?logo=github"></a>
  <a href="LICENSE"><img alt="GPL-3.0-or-later license" src="https://img.shields.io/github/license/DumiFlex/ComfyUI-Wildcard-Pipeline"></a>
  <a href="https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/DumiFlex/ComfyUI-Wildcard-Pipeline/ci.yml?branch=main&label=ci"></a>
</p>

Wildcard Pipeline gives you variety without giving up control. Build prompts that
adapt to earlier choices, reuse your favorite settings across workflows, and
generate batches, comparisons, photoshoots, or storyboards without rewriting
every prompt by hand.

It's **free, open source, and local-first**. No account or language model is
required for the core features. If you already use traditional wildcard packs,
you can import them instead of starting from scratch.

## Why Wildcard Pipeline?

With independently randomized choices, your prompt may combine a snowy mountain
with a swimsuit, or a rainy night with bright sunlight. Wildcard Pipeline lets
you decide which combinations make sense.

| Independent wildcard picks | With rules you define in Wildcard Pipeline |
| --- | --- |
| Snowy mountain, swimsuit | Snowy mountain, winter coat |
| Tropical beach, winter coat | Tropical beach, swimsuit |
| Rainy night, bright sunlight | Rainy night, neon lighting |

These are illustrative prompt combinations. You define the rules and weights;
the extension controls the prompt choices, not how the image model interprets them.

**Set the rules once. Then keep exploring.**

## What can you create?

### Generate controlled variations

Hold your subject, outfit or style prompt steady while changing scenes, lighting, or camera angles. Here, one fox subject prompt is held steady while three settings are explored: an autumn garden, a flower meadow, and a moonlit lavender field.

<p align="center">
  <a href="docs/marketing/fox-journey-repicked.jpg"><img src="docs/marketing/fox-journey-repicked.jpg" alt="Three new WAI Illustrious images of a fox in an autumn garden, a flower meadow and a moonlit lavender field" width="100%" /></a>
</p>

### Build smarter prompts

Weight choices, exclude incompatible options, and make later decisions depend on earlier ones. WP Debug shows the actual variables, rule that fired, and resulting values — no guessing why a prompt changed. The accompanying image is a new render using the resolved prompt and a different generation seed.

<p align="center">
  <a href="docs/marketing/fox-rule-trace-clean.jpg"><img src="docs/marketing/fox-rule-trace-clean.jpg" alt="Actual WP Debug trace of the fired alpine-shrine rule beside a new image generated from its resolved lighting and setting" width="100%" /></a>
</p>

### Compare combinations

Sweep selected choices, then let WP Label Grid organize them into labeled image grids or XY plots. This independent fox portrait study compares red and arctic fox coats across three lighting choices: morning light, amber sunset, and blue-hour moonlight.

<p align="center">
  <a href="docs/marketing/fox-comparison-clean.jpg"><img src="docs/marketing/fox-comparison-clean.jpg" alt="Real WP Label Grid node settings beside a generated two-fox-coat by three-lighting XY grid" width="100%" /></a>
</p>

[Open the full-resolution XY result](docs/marketing/fox-xy-grid-clean.jpg).

### Pick the best, refine only those

WP Image Filter pauses a batch so you can select the images to keep, inspect prompts and masks, and pass the selected images and matching latents and conditioning into the next sampler.

<p align="center">
  <a href="docs/marketing/fox-selection-clean.jpg"><img src="docs/marketing/fox-selection-clean.jpg" alt="Actual WP Image Filter showing a selected forest draft, alongside its refined and upscaled final result" width="100%" /></a>
</p>

<sub>All artwork was generated in ComfyUI and model-upscaled from clean outputs using 4x UltraSharp V2 Lite, then resized for these previews. The node and trace previews are actual captures, not interface mockups. Click any preview for the full-size image.</sub>

## Install

1. Open **ComfyUI Manager**.
2. Search for **Wildcard Pipeline** by **dumiflex**.
3. Install it and restart ComfyUI.

**Manual install:** download the zip from the
[latest release](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/releases/latest),
extract it into `ComfyUI/custom_nodes/`, and restart ComfyUI.

Requires ComfyUI **0.11 or newer** and Python **3.10 or newer**. The canvas
integration is built against ComfyUI frontend **1.42** and uses some frontend
internals, so significantly older or newer frontend versions may affect it.

<details>
<summary>Install from source (for developers)</summary>

A git clone has no built frontend. With Node.js and pnpm installed:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline
cd ComfyUI-Wildcard-Pipeline
pnpm install
pnpm build
```

Restart ComfyUI afterward.

</details>

## Ready-to-use workflows

Open **Workflow → Browse Templates → Wildcard Pipeline** to try one of the
included examples. They work with an empty Wildcard Pipeline library: their
lists and bundles are embedded in the workflows. Select the appropriate
checkpoint and any other required models for your installation before running.

| Workflow | What you'll learn |
| --- | --- |
| [1 — One image](example_workflows/1%20-%20One%20image.json) | Generate one image with dynamic prompts, model-aware settings, and optional LoRA switches. |
| [2 — Batches and grids](example_workflows/2%20-%20Batches%20and%20grids.json) | Sweep three shots × three lighting choices while holding a person prompt; compare all nine combinations in an XY grid. |
| [3 — Pick and refine](example_workflows/3%20-%20Pick%20and%20refine.json) | Generate four drafts, select your favorites, and upscale only the selected images. |
| [4 — Sets and stories](example_workflows/4%20-%20Sets%20and%20stories.json) | Generate varied frames, a photoshoot with held prompt attributes, or storyboard sequences. |
| [5 — Lantern Fox: Four Worlds](example_workflows/5%20-%20Lantern%20Fox%20-%20Four%20Worlds.json) | Sweep four locations, choose compatible landmarks and palettes, derive lighting and labels, select drafts, refine at 1.5× resolution, and save a labeled grid. |

**Already using a released build?** If Lantern Fox is not yet listed in your template browser, download its workflow JSON below and open it directly in ComfyUI. It is included in this repository and will ship with the next normal extension release.

All five workflows include a **Start here** note, linked documentation, and
bookmarks for navigation. The shared prompt packs use plain-language
descriptions; the Render pack supports Illustrious/NoobAI, Pony, and Flux
quality-word presets. Image/identity consistency depends on the chosen model,
conditioning, and workflow — held prompt values are not an identity guarantee.

### In action: Lantern Fox — Four Worlds

<p align="center">
  <a href="docs/marketing/lantern-fox-gallery-clean.jpg"><img src="docs/marketing/lantern-fox-gallery-clean.jpg" alt="Four images generated in ComfyUI by the Lantern Fox workflow: a snowy alpine shrine, an emerald forest, sandstone desert ruins and a violet crystal landscape. Each shares a red fox with a teal scarf." width="100%" /></a>
</p>

**One queue, four worlds.** The same subject prompt is reused across a location
sweep. Constraints keep landmarks and color palettes compatible with the selected
world, a derivation chooses the lighting and postcard title, and the Prompt Assembler combines the
result. The images above were generated locally with WAI Illustrious v17 at
832 × 1216, 24 steps, CFG 5. WP Image Filter pauses for selection. The matching latents and conditioning then pass through a 1.5× latent upscale and a second KSampler (16 steps, 0.30 denoise) to produce the final **1248 × 1824** images. WP Label Grid saves the labeled contact sheet. The showcase artwork was additionally model-upscaled with UltraSharp V2 Lite for the README; an external upscale model is not required by the example workflow. The workflow completed successfully in ComfyUI; the headless checker reported zero errors and zero warnings. [View the upscaled labeled grid](docs/marketing/lantern-fox-grid-clean.jpg).

- [Open the example workflow](example_workflows/5%20-%20Lantern%20Fox%20-%20Four%20Worlds.json) — load the JSON in ComfyUI, choose a compatible SDXL checkpoint, and queue. Use the **Start here** note and the seven native WP Note bookmarks to jump between stages. In Image Filter, select favorites or choose **Keep all** to reproduce the full gallery.
- [Import the reusable Lantern Fox pack](docs/marketing/Lantern%20Fox%20-%20Four%20Worlds.wp-pack.json) — in the Wildcard Pipeline manager, use Import to reuse its eight modules and nested bundles in another workflow. The example itself does not require the separate import: all eight modules and three bundle headers are marked as examples.

## Start with one wildcard

1. Open the **Wildcard Pipeline** manager from the ComfyUI sidebar. Create a
   wildcard called `subject` with three options: `a cat`, `a dog`, `a fox`.
2. Connect **WP Context → WP Prompt Assembler → CLIP Text Encode**. Add the
   wildcard to the Context, then enter `storybook illustration of $subject` in the Assembler.
3. Queue a few runs with the Context seed set to vary. Each run can select a
   different subject.

<p align="center">
  <a href="docs/marketing/quick-start-clean.jpg"><img src="docs/marketing/quick-start-clean.jpg" alt="Three new WAI Illustrious images illustrating the same prompt template with subject set to a cat, a dog, or a fox" width="100%" /></a>
</p>

The three pictured results were generated locally with a three-option subject sweep using WAI Illustrious v17. The [Quick Start guide](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki/Quick-Start)
walks you through building a complete first workflow.

## A visual library for your prompts

Create and organize your prompt building blocks without constantly editing text
files or copying prompts between workflows.

| Feature | Why it matters |
| --- | --- |
| **Modules and bundles** | Edit weighted wildcards, fixed values, combinations, rules, and reusable groups. Keep them in a searchable, tagged library. |
| **Prompt templates** | Reference named variables in reusable positive and negative prompt layouts. |
| **Test Runner** | Run prompt scenarios over many seeds before spending time generating images; compare results and saved baselines. |
| **Library health and debugging** | Find broken references, missing variables, duplicate or unused items, and see why a particular choice fired. |
| **Import and export** | Move your library as JSON or import existing Dynamic Prompts, PPP, Impact Pack, and Umi AI wildcard packs, including supported TXT, YAML, JSON, and ZIP formats. Review the import before saving. |
| **Community library** | Browse, install, and share reusable modules at [wp.dumiflex.dev](https://wp.dumiflex.dev/?utm_source=github&utm_medium=readme). |
| **Customize the interface** | Choose light or dark mode and combine color themes with visual styles. Turn on a pixel mascot to keep you company. |

[Explore the visual editor](public/images/docs/wildcard-editor.png) · [See the Test Runner](public/images/docs/test-runner.png)

## How it works

**Modules choose values → WP Context collects them → WP Prompt Assembler fills the template.**
Chain more Contexts, lock individual seeds, or add a Context Loop to sweep combinations. Conditions and constraints keep your prompt choices compatible; the assembled text goes to your usual text encoder.

<p align="center">
  <img src="docs/marketing/pipeline-flow.svg" alt="Modules resolve named variables in WP Context, WP Prompt Assembler fills the template, then CLIP Text Encode converts the prompt to conditioning" width="100%" />
</p>

### Handy setups people ask for

| You want | How to do it |
| --- | --- |
| **A random picture size** | Make a `size` wildcard with options such as `832x1216` and `1216x832`. Two [WP Var → Int](docs/help/WP_VarToInt.md) nodes read `$size`, one with index 0 for the width and one with index 1 for the height. Wire both into Empty Latent Image. |
| **A face detailer that matches the random face** | Connect a second [WP Prompt Assembler](docs/help/WP_PromptAssembler.md) to the same Context and write only `close-up portrait, $face`. Both prompts describe the same rolled face on every run. |
| **Settings that follow the checkpoint** | [WP Model Info](docs/help/WP_ModelInfo.md) recognizes the model, and a rule picks the size, CFG and sampler for it. Open the [One image](example_workflows/1%20-%20One%20image.json) workflow to see it wired up. |

## Use the nodes you need — with or without a pipeline

Wildcard Pipeline also includes a set of customizable tools for building better ComfyUI workflows. You can connect them to a Context or use their ordinary inputs and outputs on their own.

### Custom controls for your canvas

<p align="center">
  <a href="docs/marketing/controls-preview.jpg"><img src="docs/marketing/controls-preview.jpg" alt="Actual WP Slider with three customizable sliders, WP Slider 2D in Size mode, and WP Slider 3D in camera orbit mode" width="100%" /></a>
</p>

| Node | What you can do |
| --- | --- |
| [WP Slider](docs/help/WP_Slider.md) | Build your own 1D control panel with multiple sliders, ranges, steps, appearance, numeric outputs, and text or word mappings. |
| [WP Slider 2D](docs/help/WP_Slider2D.md) | Use a pad, size control with aspect ratios, or stick; control two numeric axes or map positions to prompt words. |
| [WP Slider 3D](docs/help/WP_Slider3D.md) | Control three axes, camera orbit and framing, or custom mapped values; combine axes with a text template. |
| [WP Toggles](docs/help/WP_Toggles.md) | Create independent on/off or pick-one switches, customize appearance and layout, output booleans, and mute or bypass wired nodes and canvas groups. |
| [WP Node Group](docs/help/WP_NodeGroup.md) and [WP Mode Relay](docs/help/WP_ModeRelay.md) | Organize and control sections of the workflow. |

### Smart notes and bookmarks

<p align="center">
  <a href="docs/marketing/note-preview.jpg"><img src="docs/marketing/note-preview.jpg" alt="Native WP Note and bookmark dock in the example workflow" width="100%" /></a>
</p>

- [WP Note](docs/help/WP_Note.md): explain your workflow directly on the canvas using formatted Markdown, images, tables, callouts, links and library import buttons. Choose card, sticky or label looks, custom colors and icons, and pin the note or make it a bookmark.
- [WP Bookmark](docs/help/WP_Bookmark.md): jump between important canvas locations using the bookmark dock. Great for sharing large workflows with a clear path through setup, generation, selection and output.

### Standalone prompt and image utilities

| Node | What you can do |
| --- | --- |
| [WP Prompt Assembler](docs/help/WP_PromptAssembler.md) | Use it as your ordinary positive and negative prompt node, with or without Context. Save and reuse prompt templates as a personal prompt library. |
| [WP File Name](docs/help/WP_FileName.md) | Name saved images after what was rolled, with folders, dates and seeds, and never a character your system refuses. |
| [WP Image Filter](docs/help/WP_ImageFilter.md) | Select images in any image batch; preserve the corresponding optional latent, mask, conditioning and other connected data for subsequent passes. |
| [WP Label Grid](docs/help/WP_LabelGrid.md) | Turn image batches into annotated contact sheets or labeled XY plots. |
| [WP Prompt Cleaner](docs/help/WP_PromptCleaner.md) | Clean up prompt text without rebuilding your prompt workflow. |
| [WP Seeds](docs/help/WP_Seeds.md) and [WP Seed List](docs/help/WP_SeedList.md) | Make repeatable seed sequences and manage seeds across loop frames. |
| [WP Model Info](docs/help/WP_ModelInfo.md) | Work with model metadata and build model-aware prompt logic. |
| [WP Debug](docs/help/WP_Debug.md) | Inspect resolved variables and follow the decisions in the execution trace. |

[Full module and node reference](docs/reference.md) ·
[Modules](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki/Modules) ·
[Nodes](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki/Nodes) ·
[Concepts](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki/Concepts)

## Optional AI tools

Wildcard Pipeline's core works without an LLM.

- **AI assistant:** optionally connect Ollama, LM Studio, llama.cpp,
  Claude, or OpenAI to draft modules, explain test results, organize a library,
  and build packs. Review suggestions before saving or applying them.
- **AI agents and MCP:** coding agents can inspect, validate, and test workflows
  and library modules without starting ComfyUI or using a GPU for the WP engine.
  Agents edit a copy through structured operations. The Lantern Fox example above was built and checked using the Wildcard Pipeline agent tools, then run locally in ComfyUI.

The agent setup and commands are in the
[reference](docs/reference.md#ai-agents) and built-in documentation under
**AI assistant → AI agents (MCP)**. Its configuration already includes the Python (portable, venv or conda) and folder for your installation.

## Learn at your own pace

Begin with the [Wiki](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/wiki)
or these narrated tutorial playlists:

| Playlist | Topics |
| --- | --- |
| [Get started](https://www.youtube.com/playlist?list=PLL3gpkYlX_Lk) | Install, first prompts, and basic modules |
| [Examples](https://www.youtube.com/playlist?list=PLPLr4xEq-3TA) | Complete workflows |
| [Advanced](https://www.youtube.com/playlist?list=PLDrl0ZXngWsY) | Rules and advanced prompt control |
| [Library](https://www.youtube.com/playlist?list=PLGQhUveOpjMs) | Visual management and organization |
| [Nodes](https://www.youtube.com/playlist?list=PLD9orcFSB7nI) | Individual workflow nodes |
| [AI assistant](https://www.youtube.com/playlist?list=PLTkbhMOBM8zs) | Optional assistant capabilities |

Select the indigo **?** above a WP node to open the relevant built-in help
page directly over the canvas.

## Community and support

- [Discord](https://discord.gg/BFYR9WQdVR): ask questions, share workflows and
  images, report bugs, or request features.
- [Community library](https://wp.dumiflex.dev/?utm_source=github&utm_medium=readme):
  find modules and bundles, or share your own with everyone or by link.
- [GitHub Issues](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline/issues):
  reproducible bugs and feature requests.

Wildcard Pipeline is made independently by one developer. If it helps you,
consider [starring the repository](https://github.com/DumiFlex/ComfyUI-Wildcard-Pipeline)
to help more people discover it, or supporting development via
[GitHub Sponsors](https://github.com/sponsors/DumiFlex),
[Buy Me a Coffee](https://buymeacoffee.com/dumiflex), or
[PayPal](https://paypal.me/DumiFlex).

## Privacy and license

Prompt generation, canvas nodes, and the library manager run locally. Update
checks can be disabled. The Community page and optional autocomplete download
use the network only in the circumstances described in
[Network access](docs/network-access.md). The optional AI assistant is off by
default and uses the model server and web tools you configure; cloud providers
receive the content needed for your requests.

Contributions are welcome: [developer setup](.github/CONTRIBUTING.md).

Copyright (C) 2026 DumiFlex. Released under the
[GNU General Public License v3.0 or later](LICENSE).

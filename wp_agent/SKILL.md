---
name: wildcard-pipeline
description: Build, check, test or change Wildcard Pipeline (WP) workflows and library packs for ComfyUI. Use whenever a task touches a workflow with WP nodes (WP Context, WP Prompt Assembler, WP Toggles, WP Slider, WP Seeds …) or the WP module library (wildcards, fixed values, combines, derivations, constraints, bundles).
---

# Wildcard Pipeline

Work through the `wp_*` MCP tools (the `wildcard-pipeline` MCP server). They read the
real library, run the real WP nodes without ComfyUI or a GPU, show what the
canvas would flag, and make every edit safely. If the tools are missing, tell
the user how to add them (see "Setup" below) instead of editing files by hand.

## Never

- Never edit a workflow's JSON or a module's payload by hand, and never type
  an id, `_uid` or option id. `wp_workflow_edit` and `wp_library_write` make
  them. Hand-made ids are what break workflows on load.
- Never overwrite the user's workflow. `wp_workflow_edit` writes
  `<name>.edited.json` next to it; tell the user that file's name.
- Never call a workflow fixed before `wp_workflow_check` shows no errors and
  `wp_workflow_run` shows the prompts you meant.

## The loop

1. `wp_guide topic=start` once per session. Read the card for any module kind
   or idea you are about to use (`chain`, `order`, `ids`, `bundles`,
   `frames`, `constraint`, `derivation` …) before you use it.
2. `wp_workflow_inspect` to see the chain in run order, every node's rows and
   bundles.
3. `wp_library search / read / vars` to find modules and see which module
   writes and which reads each `$variable`. A module made inside the workflow
   isn't in the library: `wp_library read id=<id> workflow=<file>` shows it.
   For a new module, `wp_guide topic=payloads` has every kind's payload; leave
   option, value and rule ids out (the tools make them).
4. Plan where each change goes. `wp_order_explain` on a row says where its
   reads are written, where its writes are read, and which rows it may move to.
5. `wp_workflow_edit` with all the ops for one step. It re-checks the
   workflow and refuses an edit that adds a problem, saying why: read that
   answer and change the plan, don't `force` past it.
6. `wp_workflow_check` on the edited file: fix every error; read every warning.
7. `wp_workflow_run` and read the prompts it makes (`runs` > 1 to see the
   picks move). For odds, constraints and rules on their own, use `wp_test`
   on a stack of library ids, with stand-ins for other nodes (Loop, Toggles,
   Slider, Seeds, Model Info, Injector, plain values) upstream or between
   modules.

## Five rules that break workflows

1. The context chain stays wired: WP Context Loop → WP Seeds / Model Info /
   Toggles / Slider / Injector → WP Context → … → WP Prompt Assembler. A new
   node goes in with `add_node after=<node>`; a cut wire empties every node
   below it. A workflow you build from an empty canvas is not finished until
   it can make an image, even when the task only talks about prompts: end with
   `add_render` after the Assembler (it wires WP Model Info's model too). The
   check warns `no_image` / `model_unwired` until it has. Those (and
   `no_assembler`) never refuse an edit: a step-by-step build goes through
   and the result lists them under `still_to_do` until they're done.
   Give nodes titles that say their job ("Hair and outfit", not "Ctx").
2. A module reads only what is written above it (earlier rows, earlier
   nodes). The checks look both ways only to warn you; the run does not.
3. A constraint sits after its source wildcard and before its target.
4. Ids and `_uid`s come from the tools. A second use of one module gets its
   own binding (`$name_2`), which `add_module` gives it.
5. A bundle's rows stay together, and sub-bundles go one level deep. Add,
   move and remove whole bundles with the bundle ops.

## When something fails

- A tool error says what was wrong and how to fix it: follow it, don't retry
  the same call.
- `wp_workflow_run` lists `needs` for inputs it had to guess (a seed from a
  foreign node, a checkpoint for Model Info). Pass them with `set` / `model`.
- A finding names its node, row and a fix: the tool call that fixes it.
- Not sure how a feature works? `wp_guide search=<words>` searches the
  built-in docs.

## Saving to the library

`wp_library_write` saves modules and bundles only when the user started the
server with `--allow-write`. The engine checks every payload; copy the
example from the kind's guide card, and let the tool make the ids. Ask the
user before saving anything they didn't ask for.

## Setup

```
pip install "mcp>=2.3"
python <ComfyUI>/custom_nodes/ComfyUI-Wildcard-Pipeline/wp_agent mcp
```

Use the Python ComfyUI uses (the portable build's `python_embeded\python.exe`).
It uses the same library as ComfyUI; `--library <file>` picks another. Add
`--allow-write` to let the agent save to the library, and `--root <folder>`
(repeatable) to keep the workflow tools to those folders. Node.js on the PATH adds the canvas checks; without it the structure
checks still run.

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
- Never write a script (Python, PowerShell, jq) to change a workflow because
  an operation looks too big. Change the part: `set_row`, `set_cell`,
  `set_part`; for broken ids and bundles there is `repair`. If none fits, tell
  the user.
- Never call a workflow fixed or clean before `wp_workflow_check` shows
  nothing new and `wp_workflow_run` shows the prompts you meant. Problems from
  before your edit are still problems: say how many are left.
- Never make copies of a workflow to try other switches. `wp_workflow_run`
  takes them for one run: `set={"7.rain": true}`.

## The loop

1. `wp_guide topic=start` once per session. Read the card for any module kind
   or idea you are about to use (`chain`, `order`, `ids`, `bundles`,
   `frames`, `constraint`, `derivation`, `syntax`, `negatives`, `switches`,
   `models` …) before you use it.
2. `wp_workflow_inspect` to see the chain in run order, every node's rows and
   bundles. `row=` shows one row whole, `find=` shows where a text stands and
   its path; don't ask for everything with `full` on a big workflow.
3. `wp_library search / read / vars` to find modules and see which module
   writes and which reads each `$variable`. Search also looks inside: an
   option's text, a tag, a template. A module made inside the workflow
   isn't in the library: `wp_library read id=<id> workflow=<file>` shows it.
   For a new module, `wp_guide topic=payloads` has every kind's payload; leave
   option, value and rule ids out (the tools make them).
4. Plan where each change goes. `wp_order_explain` on a row says where its
   reads are written, where its writes are read, and which rows it may move to.
5. `wp_workflow_edit` with all the ops for one step. It re-checks the
   workflow and refuses an edit that adds a problem, saying why: read that
   answer and change the plan, don't `force` past it. Send the smallest op:
   one switch, icon or slider is `set_row`, one rule cell is `set_cell`, one
   option or value is `set_part`. Icons come from `wp_guide topic=icons`.
6. `wp_workflow_check` on the edited file. It compares with the original:
   fix everything under `new`, and report what was `already_there`.
7. `wp_workflow_run` and read the prompts it makes (`runs` > 1 to see the
   picks move). `look_at` lists slips in the finished text (an open bracket,
   "a old", a variable that stayed as typed): fix the ones you made. For odds, constraints and rules on their own, use `wp_test`
   on a stack of library ids, with stand-ins for other nodes (Loop, Toggles,
   Slider, Seeds, Model Info, Injector, plain values) upstream or between
   modules.

## When you change the odds

Anything that touches a constraint, a weight, a filter or a derivation test:

1. Edit. `set_cell` answers with what the row lets through now; read it. An
   `only` is a guest list: everything its row doesn't name stays out, so
   removing or replacing one lets all of that back in.
2. Compare: `wp_workflow_run` on the edited file with `against="original"`,
   `runs` of 200 and `show` set to the source and target variables. Use `set`
   for the switches the change is about. Don't compare numbers by hand.
3. Values under `changed` must be the ones you meant; say so to the user with
   the numbers. `may_be_chance` is not an effect: don't report it as one.
4. Try the mixes too, not only the one case you were asked about: each source
   value the rule doesn't name should behave as before.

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
   move and remove whole bundles with the bundle ops; `make_bundle` frames rows
   that are there.

## When something fails

- A tool error says what was wrong and how to fix it: follow it, don't retry
  the same call.
- `wp_workflow_run` lists `needs` for inputs it had to guess (a seed from a
  foreign node, a checkpoint for Model Info). Pass them with `set` / `model`.
- A finding names its node, row and a fix: the tool call that fixes it.
- `copies_differ`: something wrote the file by hand and the node now holds two
  versions. ComfyUI opens the by-name one. Compare what each has, ask the user
  if it isn't clear, then `use_copy`. Other edits to that node wait for it.
- A result with `cut` was too long: ask for less, the way it says.
- Not sure how a feature works? `wp_guide search=<words>` searches the
  built-in docs, and `page=` with `section=` reads any part of them whole.
- The user only has a picture? A `.png` ComfyUI saved opens like a workflow
  file; edits go into `<name>.edited.json`.
- "My library is a mess": `wp_library action=health` lists what is broken,
  doubled or unused. Ask before you clean up.

## When the workflow is already broken

Duplicate ids, rows outside their bundle, unregistered tags: copies made by
hand or by a script do that, and the check lists dozens of errors for one
cause. Don't fix them one at a time.

1. `wp_workflow_edit` with `{"op": "repair"}` and `preview=true`. Read `done`
   (what it would put right) and `problems_left`.
2. If it asks about `picks`: a constraint names a row that is there twice.
   `own` lets each rule follow the copy in its own block, `all` lets it reach
   every copy. Choose by what the pack is for, or ask the user.
3. Send it without `preview`. What is left is yours: `relink` points rules and
   refs from a wildcard that is gone to the one that replaced it.
4. Run it `against="original"`: a repair keeps every row where it is, so what
   changed are rules that reach the right copy now. Tell the user which.

Several ops in one call are judged once all are done, so steps that only make
sense together (a tag's new name on options and in a rule) go in one call.

## What these tools don't do

Steps, sampler, checkpoint, image size and other packs' nodes: ComfyUI's own
MCP server changes those, when the user has it. Here `set_widget` can set a
widget of any node, but nothing is run or checked beyond the WP nodes.
For what makes a pack good (options, tags, which rule to use, the prompt's
style), read the `wildcard-pipeline-packs` skill.

## When an edit was wrong

`wp_workflow_undo` on the edited file takes back the last `wp_workflow_edit`
call (`steps` for more, `action=list` to see them, `redo` to go forward again).
Keep passing the `.edited.json` path: editing the original a second time is
refused, because it would throw away the edits made so far.

## Saving to the library

`wp_library_write` saves modules and bundles only when the user started the
server with `--allow-write`. The engine checks every payload; copy the
example from the kind's guide card, and let the tool make the ids. Ask the
user before saving anything they didn't ask for.

1. Try a new module first: put `{"kind", "name", "payload"}` on a `wp_test`
   stack. Save it once it does what it should.
2. Change a saved one with `edit_module` and `edits` (the parts that change, as
   in `set_part` and `set_cell`), not by sending the whole payload back.
3. A change is only previewed: read `changes` and `watch`, run `wp_test` with
   `preview=<token>` when it is about odds, tell the user, then `save` with the
   token. The library is backed up first, and the version before stays in the
   module's Version history.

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

This skill is a copy, so an extension update leaves it behind. `wp_guide` says
when it is out of date; `python <…>/wp_agent skill --update` renews every copy.

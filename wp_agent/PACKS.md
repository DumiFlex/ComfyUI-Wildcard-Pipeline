---
name: wildcard-pipeline-packs
description: Plan and write a good Wildcard Pipeline pack for ComfyUI, what goes into wildcards, tags, weights, constraints and rules, and how the prompt should read for the image model. Use when the user wants a new pack, more or better options, more variety, picks that fit together, or a review of a pack before sharing it. For safe edits, checks and runs of workflow files use the wildcard-pipeline skill as well.
---

# Writing a good pack

A pack is a set of modules that rolls a prompt. A good one gives pictures that
differ, never contradicts itself, and is easy for the next person to change.
The `wp_*` tools do the work (see the `wildcard-pipeline` skill); this is about
what to build with them.

## 1. Plan before you build

1. Write one finished prompt by hand, in the style of the user's image model
   (`wp_guide topic=models`). Not sure which model? Look for the checkpoint in
   the workflow, else ask.
2. Mark what changes in it. Each part is one wildcard. What never changes is a
   fixed value.
3. Mark what must fit together (a raincoat and rain). Write each pair down as
   "X only with Y", "X never with Y" or "X more often with Y".
4. Look for what is there already: `wp_library action=search` by name and by
   what is inside. Use a wildcard the user has before you write a second one.
5. Tell the user the plan in a few lines when it is more than a few modules:
   the variables in order, the rules, one sample prompt. Then build.

## 2. Wildcards

- One wildcard per question. "Red wool coat, smiling" answers two: split it.
- Options are all the same kind of words and fit the same gap in the sentence.
  Read three of them in the template before you write thirty.
- 8 to 20 options that look different in a picture beat 60 near copies
  ("smiling", "grinning", "a happy smile").
- No scene, light or mood inside a clothing or hair option. It fights the
  wildcard that owns it.
- Weights: leave them at 1. Make the rare ones 0.3 and the usual ones 2 or 3.
  An option at 20 makes the others pointless.
- "Sometimes nothing" is one option with `is_null`, with the weight of how
  often. Never an option called "none".
- An option that only makes sense with another detail can carry it with a
  reference: `a raincoat with @{Rain boots}`.

## 3. Tags

Tags are for rules. Give an option the tags a rule or filter asks about, and no
others.

- Name the quality, not the thing: `warm`, `formal`, `indoor`. 2 to 5 per
  wildcard is plenty.
- The same word in every wildcard: not `cold` here and `winter` there.
- Every option that the rule is about needs its tag. One without falls through.

## 4. Rule or constraint?

| You want | Use |
|---|---|
| A pick to fit an earlier pick | a **constraint** on tags |
| A short list of what may go with it | a constraint with `only` |
| More or less often with it | a constraint with `boost` / `reduce` (2 to 4, or 0.3) |
| Words added because of a pick, a switch or a model | a **derivation** |
| Two picks in one phrase | a **combine** |
| The same words everywhere | a **fixed value** |
| The same pick on every frame | `seed_scope: hold` on the row |

- A constraint sits between its source and its target.
- `only` is a guest list: everything the row doesn't name stays out, also
  options added later. Use `exclude` when just one thing is wrong.
- Don't replace a constrained pick in a derivation: the pick is thrown away.
- A derivation with many "if X then Y" lines is a constraint in disguise.
- Leave every source value something to roll, or mark one option as `fallback`.

Read `wp_guide topic=constraint` and `topic=derivation` before the first one.

## 5. Order

Drivers first (season, class, rating), then who, how they look, what they wear,
what they do, where, light and camera, style and quality last. Then the
template. Combines and derivations come after everything they read. Group each
layer with `make_bundle`, and give nodes and modules names a person
understands.

Blueprints to copy (character, outfit and shoes, landscape, story, product …)
are sections of `wp_guide page=pack-structure`, e.g.
`section="Blueprint: character"`.

## 6. The prompt

- Write for the model. Pony, Illustrious and NoobAI want Danbooru tags with
  their own quality words; Flux, Qwen-Image, Z-Image and the video models want
  sentences. Don't mix both.
- A word that only one model reads goes into a derivation on `$model_variant`.
- Put negatives on the option they belong to, and `$negatives` into the
  Assembler's negative template. Some models ignore negatives.
- A variable that can be empty takes its comma or its "wearing" with it: put
  those words into the option or a combine, not the template.
- A video prompt says what happens, not only what is there.

## 7. Prove it

1. `wp_test` on the stack with 200 seeds: does every option come up, and about
   as often as you meant?
2. For each pair from step 1.3, look at `show=[source, target]`. Not one seed
   may break an "only" or a "never".
3. `wp_workflow_run` with 10 runs and read all ten prompts aloud. Would you
   draw each of them? Fix what `look_at` lists.
4. Change, then compare with `against`. Don't judge by two samples.

## 8. Before sharing

- Every module has a name and a one-line description; no "Wildcard 3".
- `wp_library action=health` shows nothing broken about the pack's items.
- No file paths, personal names or trigger words of LoRAs the others don't have.
- The rating fits the strongest thing the pack can roll, not the usual one.
- What the pack needs from outside (an injected `$subject`, a LoRA) stands in
  its description.
- The user shares it themselves, from the Share window.

## Leave alone

- Don't add wildcards the user didn't ask for. "More hair colours" means
  options in Hair.
- Don't rewrite the user's own wording while you fix something else.

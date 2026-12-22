"""How to build well: the authoring guide the chat and the pack planner share.

The module prompts say what each field means; this says which feature fits
which job and how to make the prompts that come out coherent. Kept in one
place so the chat and the pack builder give the same advice, and checked by
`tests/engine/ai/test_ai_guide.py` against the tools and settings it names.
"""
from __future__ import annotations

import json
import re

SYNTAX = """\
Text grammar (the compilers check it and say what to fix):
- $name reads a variable; $name.0 the first of a multi-pick; $name.AXIS the \
rolled tag of an accepts group; $name.neg its negative words. $$ is a literal $.
- {a|b|c} picks one each run; {2$$a|b|c} picks 2 joined by ", "; \
{1-3$$ and $$a|b|c} picks 1 to 3 joined by " and "; {2~$$a|b|c} may pick \
the same one twice.
- @{Wildcard name} draws from another wildcard; @{Name:warm and not wet} only \
from its options with those tags (!wet means not wet); @{Name!null} never its \
empty option.
Where each works: wildcard options and negatives: picks and @{…}, no $. \
Derivation actions and combines: everything. Fixed values: \
picks only (small variations; a real choice is a wildcard). The Assembler \
template: $ only (it has no seed: {a|b} prints as typed, @{…} prints nothing). \
Conditions: plain text or one $var.\
"""

STRUCTURE = """\
How a pack fits together, in running order:
1. Decisions: one wildcard per choice the image makes (setting, character, \
outfit, pose, camera), each with a variable. Anything a constraint, \
derivation, "match" or the template reads is one of these.
2. Details nothing reads go inside a decision's options as @{refs} filtered \
by tag. A "recipe" Outfit has options like "@{Tops:formal} with \
@{Bottoms:formal}" and "@{Dresses:casual}": the outfit stays one pick rules \
key on, and its parts still vary. The same goes for shared vocabularies \
(@{Colors:warm} in many places) and filler ({2$$, $$@{Props:indoor}}). A ref \
is a fresh pick each time and sets no variable: $outfit is the same text \
wherever it is read, two @{Colors} are two colours, and no rule can react \
to a ref's pick (rules can still narrow what a ref draws).
3. Agreement: a constraint from the anchor (or any earlier pick) to each \
wildcard that must fit it, by tags on both sides; a fallback option on the \
target so it is never empty.
4. Consequences: a derivation writes what follows from picks (a title for \
a class, ", scarf" appended in winter). It sets its own variables, never one \
a wildcard sets.
5. Drivers: a pick rules need but the image shouldn't name ($season, \
$rating, $mood) is a wildcard used "internal"; a combine or derivation turns \
it into words when it should show.
6. Assembly: fixed values for always-on words (quality header, style), \
combines to join a few variables into a phrase, one template that orders \
everything the way the image model reads it, with a standing negative.
Never: two items setting one variable; {a|b} in a fixed value or combine \
for a real choice (a wildcard has weights, tags, rules and a fallback); a \
wildcard per case of another pick ($winter_top); rule words in a template \
("if $x is set").
"""

#: Short pack shapes for the planner. Compiled-free text; kept to the
#: patterns STRUCTURE describes.
BLUEPRINTS = """\
Pack shapes that work (adapt, don't copy):
- Character: Setting (anchor) → Outfit tagged by setting, with a fallback, \
and a constraint Setting → Outfit; Hair; Eyes; Pose; Expression; fixed \
values Quality; template "$quality, 1girl, solo, $hair, $eyes, $outfit, \
$pose, $expression, $setting".
- Outfit and shoes that match: Outfit with an accepts group SHOES (each \
outfit tagged with the shoes it suits: loafers, sneakers), Shoes tagged \
with the same words, a constraint Outfit → Shoes "only" on those tags.
- Recipe: Outfit options "@{Tops:formal} with @{Bottoms:formal}" / \
"@{Dresses:casual}", where Tops, Bottoms and Dresses are vocabularies (var "").
- Seasonal: Season used "internal" → constraints to Outfit, Weather and \
Light; a combine "$outfit for $season" only when the season should show.
- Story over a WP Context Loop: Character and Outfit used "hold"; a \
derivation on $iteration sets $beat (or $pose) per frame.
- Per model: a derivation on $model_variant writes $quality and its \
negative; the template starts with $quality.
- Safe and adult from one pack: Rating used "internal" (safe, nsfw) → \
constraints that shut explicit options out of safe runs.
"""

WHICH = """\
Which feature for which job:
- A list to draw from → wildcard (one concept per wildcard: hair, outfit, \
place). A shared vocabulary drawn in several places, often narrowed by tag → \
a wildcard with no variable that others point at with @{Name:tag}. No \
variable ONLY when other options point at it: a list the prompt shows (poses, \
outfits) needs a variable the template reads.
- @{…} is a fresh pick nothing can read, test or pin: use it only for parts \
nothing else needs. Recipes: an Outfit option "@{Tops:formal} with \
@{Bottoms:formal}" (pin the recipe, the parts still vary); filler: \
"{2-3$$@{Props:indoor}}". If a rule, the template or a pin needs the value, \
it is its own wildcard read as $var ("@{Colors} jacket and @{Colors} jeans" \
gives two colours; for one colour, make Colors a wildcard bound to $color and \
write "$color jacket and $color jeans" in a combine or the template, never in \
an option: options can't read $variables).
- Text that's always the same (a style preset, quality tags) → fixed values.
- Joining picks into one phrase → combine ("$hair $eyes" → $look).
- Text that depends on picks ("if $season is winter add a scarf"), or a \
pick from a wildcard only in some cases → derivation (an action can be \
@{Hats:winter}).
- One pick changing another's odds ("elves rarely carry guns") → constraint \
(exclude for "never", reduce/boost for odds, "only" for "goes with" / "just \
these"). Exclude drops an option if ANY of its tags is excluded, so an option \
tagged both winter and summer is gone in both: for "goes with" use only. Only \
makes the row a guest list: the target keeps every option the row has a rule \
for (only, and boost/reduce with their odds) and everything else is off.
- Two picks that must agree ("shoes that match the outfit") → an accepts \
axis on both wildcards (options list what they go with) and a constraint \
keyed on it.
- "Sometimes nothing" → null_weight. "Never empty when rules narrow it" → \
a fallback option on the target. "2-3 of these" → use "pick 2-3", read \
with $var (joined) or $var.0. A choice that should stay for a whole batch → \
use "hold". A value rules need but the prompt shouldn't show → use "internal".
- A value from outside (subject typed by the user, an LLM's text, a LoRA \
trigger) → a WP Context Injector row sets it; read it like any variable. \
Per-checkpoint differences → rules on $model_family / $model_variant (WP \
Model Info). A sequence over a WP Context Loop → rules on $iteration. To key \
a constraint on such a variable, bundle a wildcard whose options are its \
values with "match $var" and make that wildcard the constraint's source. \
"match" only copies a value the variable already holds (the option with \
that exact text); it never narrows a list: to narrow one pick by another, \
use a constraint.
- Two characters → the same wildcards twice with different variables \
($a_hair, $b_hair), each pair's constraint just before its own target with \
reach "first", and a combine per character ($a_look) so each one's words stay \
together.
- Grouping a big pack → sub-bundles (one level) inside one bundle, e.g. \
Outfit and Scene sub-bundles in a Character bundle. A constraint goes in \
the same sub-bundle as its target wildcard, just before it; its source runs \
earlier (the same sub-bundle or one before).
"""

COHERENCE = """\
Making prompts coherent:
- Keep a wildcard to its one concept. A pose wildcard holds poses: no hair, \
outfit, camera framing or body shape unless the user asks. Read the request's \
flavour inside that concept (poses for "presenting" can include looking \
back, hand on hip, bent over); the other concepts get their own wildcards.
- Use the simplest feature that does the job: a constraint with an exception \
or two before a derivation, tags and one matrix row before a rule per \
option, an option's weight before a duplicate. A derivation is for text \
that depends on picks, never a lookup table of value → value.
- Reuse what the library has (search first) before creating; build only \
what the user asked for, and say what else could help instead of adding it.
- Size lists to the job: 8-30 options for a wildcard unless asked.
- Pick the anchor first (setting, season, character class), then constrain \
or derive the rest from it, so details agree with it.
- Tag options by what rules need to test (season, formality, material), not \
by everything they are. Reuse the library's tags and variables.
- Prefer reduce over exclude when variety matters; give every constrained \
target a fallback so it never comes out empty.
- Weights for realism: common things weight 2-3, rare ones 0.5.
- Match the model's style: Danbooru tags for Pony/Illustrious/NoobAI/SDXL \
anime, sentences for Flux, Krea, Z-Image, Qwen, Chroma, the video models (Wan, \
LTX, MiniMax H3) and other natural-language models. Options are short \
phrases that fit both; quality, score and rating words go in a per-model \
preset (fixed values, or a wildcard matched on $model_variant), never in \
options. Pony V6 wants its score chain and rating_*, \
Illustrious/NoobAI masterpiece-style quality tags and no score_ tags; Flux, \
Krea, Z-Image and MiniMax H3 ignore negatives (leave the negative template empty).
- Every template gets a standing negative (lowres, watermark, bad anatomy, \
… for the model's style) with $negatives where the used variables' \
negatives go; when a pack or answer has none, say so once and offer it.
- Negatives follow usage: put a negative on the option that invites it \
("strawberry blonde" → "fruit"), standing negatives (lowres, watermark) in \
the template's negative with $negatives where the used ones go.
- Order a stack: producers (fixed values, wildcards), each constraint after \
its source and before its target, derivations after what they read, \
combines last; the template reads only what's set.
"""

NODES = """\
The nodes on the user's ComfyUI canvas (what packs and answers can count on):
- WP Context runs a stack (modules and bundles) and sets $variables; \
Contexts chain, later ones read and override earlier ones. WP Prompt \
Assembler renders a template from them (prompt and negative outputs; the \
negative template's $negatives takes the negatives of the variables it used). \
WP File Name does the same for Save Image's file name.
- WP Context Injector: each row turns something from outside into a \
$variable the user names: a socket value (a LoRA trigger string, an LLM's \
text, a number) or a template over other variables. A pack expects such \
values as inputs; the user may already set others on the canvas.
- WP Context Loop: runs everything after it N times (frames), a fresh roll \
each. $iteration is the CURRENT frame number as text: "1" in the first \
frame, "2" in the second (a rule per frame tests it: $iteration equals "2"). \
$iteration_total is the frame COUNT, the same in every frame: "4" in all \
four frames of a 4-frame loop (never test it to pick a frame). The user can \
rename them (e.g. $page, $page_total). Both are internal: rules read them, \
but a template shows them only if the user turns that off, so put the frame \
number in a prompt through a derivation or combine. A sequence or story \
from one pack: derivations on $iteration (equals "1", or matches \
"^[1-3]$" for a range; there is no greater-than) set a beat or scene per \
frame, and "hold" keeps the character and outfit the same in every frame. \
Sweep mode instead runs every combination of the options the user ticks in \
chosen wildcards (a contact sheet), holding the other picks; it works best \
on short single-concept wildcards. WP Seed List gives each frame its seed.
- WP Model Info: $model_family (sdxl, sd15, sd3, flux, chroma, qwen_image, \
hidream, zimage, krea2, wan, ltxv, minimax_h3, …), $model_variant (pony, \
illustrious, noobai, animagine, or "" when the file name matches none) and \
$model_name (the checkpoint's file name); internal, known only at run time. Key per-model \
wording or quality tags on them ("match $model_variant", or a derivation).
- LoRAs: <lora:name:0.8> in a prompt is plain text to the Assembler; a \
prompt-LoRA loader node on the canvas loads it. Put the LoRA's trigger \
words next to it. A character LoRA can replace a random character: a \
derivation "when $character_lora is set, replace $character with it".
- Also: WP Prompt Cleaner (tidies spacing, duplicates, empty groups), WP \
Image Filter (pauses the run to pick images; Send to Loop keeps the picked \
frames), WP Var to Int / Float / Bool (a variable into a number or switch \
for another node, e.g. $cfg or $steps), WP Debug (shows every variable).
"""

NODES_SHORT = """\
Nodes: WP Context Injector rows set $variables from outside (LoRA triggers, \
LLM text). WP Context Loop runs N frames and sets $iteration (the current \
frame, "1" first) and $iteration_total (the frame count, e.g. "4"; never a \
frame test), internal and renamable: derivations on $iteration make a \
sequence, "hold" keeps a pick for the run; sweep mode runs every combination \
of ticked options. WP Model Info sets $model_family, $model_variant (pony, \
illustrious, noobai, animagine or "") and $model_name. <lora:name:0.8> is \
prompt text a LoRA loader node reads.
"""

CHAT = """create_bundle puts a stack in that order for you. Check with run_test before \
saying something works: look for options never picked, empty variables, \
warnings and braces left in sample prompts.
"""


#: One worked chat answer: anchor first, rules keyed on tags both sides
#: carry, a fallback on the constrained target, then a check. Compiled by
#: tests/engine/ai/test_ai_guide.py so it can't drift from the tools.
EXAMPLE_CHAT_REQUEST = "outfits that suit the season"
EXAMPLE_CHAT_STEPS: list[dict] = [
    {
        "plan": "Season is the anchor. Outfit options get warm/light tags, a "
                "constraint keys on them (winter: only warm, so the all-season "
                "fallback tagged both stays in), and a fallback keeps Outfit "
                "from ever coming out empty. Then check with run_test.",
        "message": "I'll add a Season wildcard and an Outfit wildcard that follows it.",
        "calls": [
            {"tool": "create_wildcard", "args": {
                "name": "Season", "var": "season", "options": [
                    {"text": "winter", "tags": ["winter"]},
                    {"text": "summer", "tags": ["summer"]}], "axes": []}},
            {"tool": "create_wildcard", "args": {
                "name": "Outfit", "var": "outfit", "options": [
                    {"text": "wool coat and scarf", "tags": ["warm"]},
                    {"text": "puffer jacket", "tags": ["warm"]},
                    {"text": "linen shirt", "tags": ["light"]},
                    {"text": "sundress", "tags": ["light"]},
                    {"text": "jeans and a hoodie", "tags": ["warm", "light"],
                     "fallback": True}], "axes": []}},
            {"tool": "create_constraint", "args": {
                "name": "Season → Outfit", "source_id": "Season", "target_id": "Outfit",
                "rules": [
                    {"source": "#winter", "target": "#warm", "effect": "only"},
                    {"source": "#summer", "target": "#warm", "effect": "reduce",
                     "factor": 0.2}]}},
        ],
    },
    {
        "plan": "Check the new stack with the proposed changes.",
        "message": "",
        "calls": [{"tool": "run_test", "args": {
            "stack": ["Season", "Outfit", "Season → Outfit"], "proposed": True}}],
    },
]


def _example_chat(typed: bool = False) -> str:
    lines = [f'Example. User: "{EXAMPLE_CHAT_REQUEST}"']
    for step in EXAMPLE_CHAT_STEPS:
        calls = [{"tool": c["tool"],
                  "args": c["args"] if typed else json.dumps(c["args"], ensure_ascii=False)}
                 for c in step["calls"]]
        lines.append("You: " + json.dumps({**step, "calls": calls}, ensure_ascii=False))
    lines.append("(then a last answer with \"calls\": [] saying what the test showed)")
    return "\n".join(lines) + "\n"


def _example_chat_native() -> str:
    # Told as steps, not as a transcript: small models copied a "You call:
    # read {...}" transcript into their answer as text instead of calling.
    lines = [f'Example of a good order of tool calls for "{EXAMPLE_CHAT_REQUEST}" '
             "(each one a real tool call, never written out as text):"]
    for i, step in enumerate(EXAMPLE_CHAT_STEPS, 1):
        calls = " and ".join(f"{c['tool']} with {json.dumps(c['args'], ensure_ascii=False)}"
                             for c in step["calls"])
        lines.append(f"{i}. {step['plan']} Call {calls}.")
    lines.append(f"{len(EXAMPLE_CHAT_STEPS) + 1}. Answer in plain text, with no call, "
                 "saying what the test showed.")
    return "\n".join(lines) + "\n"


EXAMPLES_CHAT = "\n" + _example_chat()
#: The same, with args as objects (chats whose server checks them, `typed`).
EXAMPLES_CHAT_TYPED = "\n" + _example_chat(typed=True)
EXAMPLES_CHAT_NATIVE = "\n" + _example_chat_native()


def text(*, slim: bool = False) -> str:
    """The chat's copy: everything, plus how to check with its tools. `slim`
    keeps the grammar and the feature choice and drops the rest."""
    if slim:
        return "\n".join([SYNTAX, "", STRUCTURE, WHICH, NODES_SHORT, CHAT])
    return "\n".join([SYNTAX, "", STRUCTURE, WHICH, NODES, COHERENCE, CHAT])


# ── prompt formats per image model ───────────────────────────────────────

#: How each model family reads a prompt: style, order, header, negative.
#: From /pr-drafts/prompt-writing-research.md §3-4, the coverage addendum
#: §6.1 and /pr-drafts/model-prompt-formats-2026-12-22.md (the makers' own
#: guides for MiniMax H3, LTX, Wan, FLUX 3, Krea 2, Z-Image, Qwen-Image 2.1);
#: one entry each so a small model gets only the one it needs. A key is what
#: WP Model Info writes to $model_family, except where one family holds
#: models that read differently (flux3, qwen_image_2).
FORMATS: dict[str, str] = {
    "pony": "Pony (SDXL): Danbooru tags, comma-separated. Start with score_9, score_8_up, "
            "score_7_up, then a source tag (source_anime, source_cartoon), then "
            "rating_safe, rating_questionable or rating_explicit. Then count (1girl, solo), "
            "character, look, outfit, pose, expression, place, light, camera, style. "
            "Negative: score_6, score_5, score_4, worst quality, low quality, watermark.",
    "illustrious": "Illustrious (SDXL): Danbooru tags. Start with masterpiece, best quality, "
                   "very aesthetic, absurdres; then count (1girl, solo), character (series), "
                   "artist, look, outfit, pose, expression, place, light, camera. Rating "
                   "words: general, sensitive, nsfw, explicit. Negative: worst quality, low "
                   "quality, lowres, bad anatomy, bad hands, extra digits, jpeg artifacts, "
                   "signature, watermark, username.",
    "noobai": "NoobAI (SDXL, from Illustrious): Danbooru tags. Start with masterpiece, best "
              "quality, newest, absurdres, highres, then safe (or explicit); then count, "
              "character (series), artist, look, outfit, pose, expression, place, light. "
              "Negative: worst quality, old, early, low quality, lowres, signature, username, "
              "logo, bad hands, mutated hands (and nsfw in a safe pack).",
    "animagine": "Animagine XL 4: Danbooru tags. Count, character, series, rating (safe, "
                 "sensitive, nsfw, explicit), then everything else, and the quality tags "
                 "LAST: masterpiece, high score, great score, absurdres. Negative: lowres, "
                 "bad anatomy, bad hands, text, error, worst quality, low quality, low score, "
                 "bad score, average score, signature, watermark, username, blurry.",
    "anima": "Anima (anime, Cosmos-based): tags and sentences mixed, at least two "
             "sentences; name the character first, then describe them. Start with "
             "masterpiece, best quality, score_7, then the rating (safe, sensitive, nsfw, "
             "explicit). Negative: worst quality, low quality, score_1, score_2, score_3, "
             "artist name (the Turbo model at CFG 1 ignores it).",
    "sdxl": "SDXL (base and photo fine-tunes): short phrases or a sentence: subject and "
            "action first, then look, outfit, place, light, camera, style. Negative: "
            "lowres, blurry, watermark, text, deformed.",
    "sd15": "SD 1.5: keywords in order of importance (subject, look, outfit, pose, place, "
            "light, camera, style, then best quality, highly detailed), under 75 tokens. "
            "Negative: lowres, bad anatomy, bad hands, extra digits, worst quality, low "
            "quality, jpeg artifacts, signature, watermark, text.",
    "flux": "Flux (1 and 2): natural sentences, subject first: who, what they are doing, "
            "then style, then place, light and camera. No quality tags, no weights; text to "
            "show goes in quotes. Flux ignores the negative prompt, so write exclusions as "
            "positive words (\"a plain background\") and don't rely on negatives.",
    "flux3": "FLUX 3 (Klein): a full caption of the scene in sentences: framing, subject, "
             "where it stands, background, light. A short prompt gives a generic picture, "
             "so say how things look (materials, colours, light) and describe a style by its "
             "traits. Text to show goes in quotes with where it sits. No quality tags, no "
             "weights; there is no negative prompt, so say what is there instead.",
    "krea2": "Krea 2: one or two paragraphs of plain prose, most important first: medium, "
             "subject, look, pose or action, then composition and camera, place, light and "
             "colour, materials, mood. Name every garment, lower half too. No quality tags, "
             "no weights; Turbo ignores the negative and words like \"no\" or \"without\" "
             "tend to add the thing, so say what is there. Text in quotes, five words at "
             "most.",
    "sd3": "SD 3.5: natural sentences: medium or style, subject and look, action, place, "
           "light, camera; text in quotes. A short negative only when a defect needs it "
           "(Large Turbo ignores it).",
    "chroma": "Chroma: natural sentences like Flux, with an optional short tag tail. "
              "Negatives work: low quality, blurry, deformed.",
    "qwen_image": "Qwen-Image: natural sentences, under 200 words: style, subject, look, "
                  "outfit, action, where things are, place, colours and light, camera; text "
                  "to render in quotes with where it goes; end with Ultra HD, 4K, cinematic "
                  "composition. Negative usually empty.",
    "qwen_image_2": "Qwen-Image 2.1: one long paragraph in English that describes the finished "
                    "picture. The first sentence names the medium, style, subject and "
                    "background (\"The image is a … photograph of …\"), then walk through the "
                    "frame: what is where (left, foreground, behind), looks, materials, light, "
                    "colours. Text to render in quotes with its place and lettering. No "
                    "instructions, no quality or resolution words. Turbo ignores the negative.",
    "hidream": "HiDream: natural sentences, most important first, under about 100 words. "
               "Only the Full model uses a negative.",
    "lumina2": "Lumina 2: long, detailed natural prose.",
    "zimage": "Z-Image (Turbo): long, detailed plain sentences: subject and look, clothing, "
              "action, place, light, camera, mood; about 80-250 words, more detail works "
              "better. No (word:1.2) weights, no quality tags. Turbo has no negative prompt "
              "at all, so write exclusions as positive words. Text to show in quotes.",
    "wan": "Wan 2.x (video): 80-120 words of sentences: style, subject and look, one clear "
           "motion with its speed (always something that happens, if only breathing or wind, "
           "never a still pose), place, light, shot size and angle, then one camera "
           "movement (the camera slowly pushes in). Wan 2.2 makes no sound, so describe "
           "none. From a start image write only the motion and the camera. The 4-step "
           "setups ignore the negative.",
    "ltxv": "LTX (LTX-2 and later, video with sound): one flowing paragraph in the present "
            "tense, 4-8 sentences: shot size and style, place and light, the action from "
            "start to end (something always happens, if only wind or breathing), "
            "how people look (feelings as visible signs, not words like sad), "
            "the camera's movement relative to the subject, then what is heard. Spoken words "
            "in quotes, with who says them and how. More shots stay in the same paragraph "
            "and name the cut (\"A hard cut shows …\"). No shot lists, no quality tags.",
    "minimax_h3": "MiniMax H3 (video with sound) reads three labelled fields, a blank line "
                  "between them:\n"
                  "integrated_multimodal_description: [Shot 1] <style>, a <shot size> frames "
                  "<subject and place>. <action in the present tense>. The camera <move> at "
                  "<slow/fast> speed as <what happens>. <Speaker> (S1) says: <d>[English] "
                  "words</d>\n\n"
                  "overall_soundscape: <1-4 sentences on ambience and physical sounds>\n\n"
                  "non_diegetic_music: <1-3 sentences on instruments, tempo and dynamics, or "
                  "N/A>\n"
                  "About 5 seconds, so one moment, in which something happens (an action, or at "
                  "least wind, swaying, breathing), never only how things look. A later "
                  "shot starts with its time: [Shot 2] "
                  "At 00:03.500, the camera cuts to …. Spoken words always go in <d>[Language] "
                  "…</d>, text on screen in quotes, music heard in the scene in the first "
                  "field. No quality tags, no negative prompt.",
}

#: Families that read prose, not tags: the pack builder writes their prompt as
#: sentences around the picks (`pack/scene.py`).
PROSE_FAMILIES = frozenset({"flux", "flux3", "krea2", "sd3", "chroma", "qwen_image",
                            "qwen_image_2", "hidream", "lumina2", "zimage", "wan", "ltxv",
                            "minimax_h3"})
#: Families that ignore the negative prompt however they are run.
NO_NEGATIVE_FAMILIES = frozenset({"flux", "flux3", "krea2", "zimage", "minimax_h3"})
#: Families that make video.
VIDEO_FAMILIES = frozenset({"wan", "ltxv", "minimax_h3"})

_FAMILY = [
    (re.compile(r"pony(?!tail)|pdxl", re.I), "pony"),
    (re.compile(r"noob", re.I), "noobai"),
    (re.compile(r"illustrious|\bill?xl\b|\bwai\b", re.I), "illustrious"),
    (re.compile(r"animagine", re.I), "animagine"),
    (re.compile(r"\banima\b|cosmos", re.I), "anima"),
    (re.compile(r"minimax|\bhailuo\b", re.I), "minimax_h3"),
    (re.compile(r"\bltx(?:v|av)?(?=\b|[-_ ]?\d)", re.I), "ltxv"),
    (re.compile(r"flux[-_. ]*3", re.I), "flux3"),
    # Krea 2 is its own model; "FLUX.1 Krea dev" is a Flux.
    (re.compile(r"krea[-_ ]?2|(?<!flux )(?<!flux1 )(?<!flux1-)(?<!flux\.1 )(?<!flux\.1-)"
                r"(?<!flux-)\bkrea\b(?![-_ ]?dev)", re.I), "krea2"),
    (re.compile(r"flux(?![-_. ]*3)", re.I), "flux"),
    (re.compile(r"\bsd ?3(?:\.5)?\b|stable diffusion 3", re.I), "sd3"),
    (re.compile(r"chroma(?!tic)", re.I), "chroma"),
    (re.compile(r"qwen[-_ ]?image[-_ ]?2(?:[._]?\d)?(?!\d)", re.I), "qwen_image_2"),
    (re.compile(r"qwen(?![-_ ]?image[-_ ]?2(?:[._]?\d)?(?!\d))", re.I), "qwen_image"),
    (re.compile(r"hidream", re.I), "hidream"),
    (re.compile(r"z[-_ ]?image", re.I), "zimage"),
    (re.compile(r"lumina", re.I), "lumina2"),
    (re.compile(r"\bwan(?:[ -]?2(?:\.\d)?)?\b", re.I), "wan"),
    (re.compile(r"\bsd ?1\.?5\b|\bsd15\b", re.I), "sd15"),
    (re.compile(r"sdxl|\bxl\b|juggernaut|realvis", re.I), "sdxl"),
]


#: Families built on SDXL: next to one of these, "XL" names it, not SDXL.
_ON_SDXL = frozenset({"pony", "illustrious", "noobai", "animagine"})


def families_in(text: str) -> list[str]:
    """Every family ``text`` names, in `_FAMILY` order ("Pony and Flux" →
    pony, flux); "Illustrious XL" is Illustrious alone, not also SDXL."""
    out = [key for rx, key in _FAMILY if rx.search(text or "")]
    if "sdxl" in out and _ON_SDXL & set(out):
        out.remove("sdxl")
    return out


def without_models(text: str) -> str:
    """``text`` without the model names and their version numbers ("an
    LTX-2.5 video pack" → "an video pack"), for code that reads counts."""
    out = text
    for rx, _ in _FAMILY:
        out = re.sub(rf"(?:{rx.pattern})(?:[-_. ]?v?\d+(?:\.\d+)*)?(?![\w])", " ", out, flags=re.I)
    return out


def unnamed(text: str, families: list[str]) -> str:
    """Prompt text without the name of the image models it is for ("LTX
    documentary wildlife footage" → "documentary wildlife footage"): they
    would draw it. Other models' names are words here ("a Pony"), and so is
    a lower-case "wan"."""
    out = text
    for rx, name in _FAMILY:
        if name not in families:
            continue
        out = re.sub(rf"(?:{rx.pattern})(?:[-_. ]?v?\d+(?:\.\d+)*)?(?![\w])[ ]?",
                     lambda m: "" if re.search(r"[A-Z]", m.group(0)) else m.group(0),
                     out, flags=re.I)
    return re.sub(r"[ \t]{2,}", " ", out).strip() if out != text else text


#: Words that say a request is about horses, not the Pony model family.
_HORSE_ASK = re.compile(r"\b(?:horses?|equine|mares?|stallions?|foals?|ponies|unicorns?|"
                        r"centaurs?|my little pony|pony ?tails?|riding|ranch|farm animals?)\b",
                        re.I)


def model_word_note(text: str) -> str:
    """A line telling the planner and the item calls that "Pony" in the
    request is the Pony Diffusion model family, not the animal ("an
    explicit Pony pack" came out with "earth pony" and "mare" options,
    Qwen 4 sweep 2026-12-16). "" when the request names no Pony or is
    about horses."""
    if "pony" not in families_in(text) or _HORSE_ASK.search(text or ""):
        return ""
    return ("\"Pony\" in the request is the Pony Diffusion image model family (score_9, "
            "source_ and rating_ tags), not the animal: no ponies, horses, mares or hooves "
            "anywhere in the pack.")


def family(model: str) -> str:
    """The FORMATS key a model name means ("PonyXL v6" → "pony"), or ""."""
    for rx, key in _FAMILY:
        if rx.search(model or ""):
            return key
    return ""


#: How each family is named to the user ("for Illustrious"); every label
#: matches its own `_FAMILY` pattern, so `family(label)` gives the key back.
FAMILY_LABEL = {
    "pony": "Pony", "noobai": "NoobAI", "illustrious": "Illustrious", "animagine": "Animagine",
    "anima": "Anima", "flux": "Flux", "sd3": "SD3", "chroma": "Chroma",
    "qwen_image": "Qwen-Image", "hidream": "HiDream", "lumina2": "Lumina", "wan": "Wan",
    "sd15": "SD 1.5", "sdxl": "SDXL", "minimax_h3": "MiniMax H3", "ltxv": "LTX",
    "flux3": "FLUX 3", "krea2": "Krea 2", "zimage": "Z-Image",
    "qwen_image_2": "Qwen-Image 2.1",
}


def family_names(text: str) -> str:
    """The image model families ``text`` names, as labels ("pony, flux" →
    "Pony, Flux"), or "". A checkpoint or LoRA file name becomes its family
    ("illustriousXLv01_stabilizer_v1.185c" → "Illustrious"), and words that
    name no family go, so a plan never shows a file name or a cut-off word
    as its model (Dumi 2026-10-21: "for illustriousXLv01_stabilizer_v1.185c,
    ani")."""
    out: list[str] = []
    for part in re.split(r"[,/&+;]|\band\b|\bor\b", text or ""):
        key = family(part.strip())
        label = FAMILY_LABEL.get(key, "")
        if label and label not in out:
            out.append(label)
    return ", ".join(out)


def format_line(model: str) -> str:
    """How the named image model reads a prompt, or "" for an unknown one."""
    return FORMATS.get(family(model), "")


def model_note(text: str) -> str:
    """For a chat message that names an image model: how it reads a prompt,
    and how a per-model preset is built, or "" when it names none. Goes in
    the message tail, so only the one model's line is ever sent."""
    key = family(text)
    if not key:
        return ""
    return (f"(How that model reads a prompt: {FORMATS[key]} A quality preset for it is "
            "fixed values with these exact words, no weights unless asked; for several "
            "models, a derivation on $model_family from WP Model Info, which is a node "
            "that sets variables, not a wildcard a constraint can use.)")


#: For a pack rated nsfw only: the safeguards first (engine/ai/adult.py
#: drops clearly minor words and flags costume words), then how
#: such packs are built.
NSFW = """\
Adult pack (rated nsfw). Every character is an adult: say so once where a \
character is introduced (woman, man, adult, an age of 18 or more); don't \
add "mature" unless the user asks for an older look. Adult body words the \
user asks for (petite, small breasts, slim, curvy) are fine. Never a child, \
a teen, a character whose canon age is under 18 (even "aged up"), or a real \
person's name or likeness, and never sex without consent (rape, forced, \
against their will, unconscious); rough or kinky play between consenting \
adults is fine. A costume the user asks for (school uniform) is fine on an \
adult. Clearly minor words (child, loli, an age under 18) and non-consent \
words are always left out; words an adult can wear too (school uniform, \
teen) are flagged for the user. Structure: a Rating \
wildcard used "internal" (safe, nsfw) gates explicit options by constraint, \
so the pack makes safe images too; a clothing-state wildcard (dressed, \
partly undressed, topless, nude) with constraints to Outfit ("only" rules: \
nude allows no outfit, with an empty fallback); poses and acts tagged by \
how many people they need, with a constraint from the count. Tag packs use \
Danbooru's own tags for body, clothing state and acts; Pony adds \
rating_explicit (or rating_questionable) to its header, Illustrious and \
NoobAI an nsfw or explicit rating word, and NoobAI drops nsfw from its \
negative.
"""

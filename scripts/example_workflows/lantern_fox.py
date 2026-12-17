"""Lantern Fox — a self-contained, sweep-driven postcard example."""

from __future__ import annotations

import json
from pathlib import Path

from graph import Workflow, note_value, stable_uuid, view
from packs import (
    Bundle,
    O,
    branch,
    combine,
    constraint,
    context_value,
    derivation,
    eq,
    fixed,
    put,
    rule,
    uid_of,
    wildcard,
)

NAME = "5 - Lantern Fox - Four Worlds"
SCOPE = "lantern-fox"
SCENES = [
    (
        "alpine",
        "Alpine shrine",
        "snow-covered alpine shrine, snowflakes, towering fir trees, blue mountains",
        "soft icy-blue dawn, warm golden lantern glow",
        "icy blue and amber, white snow, muted indigo",
        "snow-laden torii gate",
        "frozen stone lanterns",
    ),
    (
        "forest",
        "Emerald forest",
        "ancient emerald forest, mossy stone path, towering ferns and giant trees",
        "warm shafts of sunlight through the leaves, glowing particles",
        "forest green and warm gold, teal and moss accents",
        "glowing mushrooms by the path",
        "small waterfall and luminous fireflies",
    ),
    (
        "desert",
        "Desert ruins",
        "ancient desert ruins, rolling sand dunes, weathered sandstone arches",
        "late-afternoon sun, long shadows, gentle dust haze",
        "warm ochre, turquoise and coral, copper tones",
        "ancient carved sandstone columns",
        "windblown sandstone arch and scattered petals",
    ),
    (
        "twilight",
        "Twilight woodland",
        "mystical blue-hour woodland, luminous violet crystals, star-filled sky",
        "violet moonlight, soft rim light, glowing lantern",
        "deep indigo, violet and rose, amber highlights",
        "luminous amethyst crystals",
        "floating luminous petals and stars",
    ),
]
HERO = "solo red fox, one fox, quadruped, animal focus, white fluffy chest, amber eyes, teal scarf, fluffy tail, small glowing brass lantern beside fox"
STYLE = "masterpiece, best quality, highres, detailed atmospheric landscape, painterly storybook illustration, charming fantasy concept art, intricate detail"
FRAMING = "full body fox in foreground, medium wide shot, fox prominently visible, eye level, detailed background, atmospheric depth"
POS = "$art_style, $hero, $framing, $art_direction, beautiful composition, no text"
NEG = "worst quality, low quality, lowres, blurry, bad anatomy, extra limbs, duplicate animal, multiple animals, human, humanoid, anthro, person, biped, poorly drawn, watermark, signature, text, logo"


def make_pack():
    tags = [s[0] for s in SCENES]
    matrix = {s: {t: ("exclude", 0) for t in tags if t != s} for s in tags}
    character = fixed(
        "Lantern Fox · Character and style",
        [("hero", HERO), ("art_style", STYLE), ("framing", FRAMING)],
        desc="Shared prompt attributes, style and framing. The model still interprets each image independently.",
        scope=SCOPE,
    )
    world = wildcard(
        "World · Location",
        "realm",
        [O(s[2], tags=[s[0]]) for s in SCENES],
        desc="Four settings, one per sweep frame.",
        scope=SCOPE,
    )
    landmark = wildcard(
        "World · Landmark",
        "landmark",
        [O(v, tags=[s[0]]) for s in SCENES for v in s[5:]],
        desc="Two possible accents per world.",
        scope=SCOPE,
    )
    palette = wildcard(
        "World · Color palette",
        "palette",
        [O(s[4], tags=[s[0]]) for s in SCENES],
        desc="Four matching color palettes.",
        scope=SCOPE,
    )
    match_landmark = constraint(
        "World → Landmark compatibility",
        world,
        landmark,
        matrix,
        desc="Exclude accents for other worlds before selecting a landmark.",
        scope=SCOPE,
    )
    match_palette = constraint(
        "World → Palette compatibility",
        world,
        palette,
        matrix,
        desc="Keep the palette compatible with the selected world.",
        scope=SCOPE,
    )
    light = derivation(
        "World · Conditional lighting and title",
        [
            rule(
                "lantern-fox-light-and-title",
                [
                    branch(
                        eq("realm", s[2]),
                        put("lighting", s[3]),
                        put("world_title", s[1]),
                    )
                    for s in SCENES
                ],
                put("lighting", "diffuse soft daylight"),
                put("world_title", "New world"),
            )
        ],
        desc="Derive the lighting and a short postcard label from the realm.",
        scope=SCOPE,
    )
    direction = combine(
        "World · Art direction",
        "art_direction",
        "$realm, $landmark, $lighting, $palette",
        desc="One reusable art-direction phrase.",
        scope=SCOPE,
    )
    identity = Bundle(
        "01 · Lantern Fox — Character and style", "#4f8cff", [character], scope=SCOPE
    )
    worlds = Bundle(
        "02 · Four Worlds — Art direction",
        "#9872dc",
        [world, match_landmark, landmark, match_palette, palette, light, direction],
        scope=SCOPE,
    )
    return Bundle(
        "Lantern Fox — Four Worlds", "#3bb89e", [identity, worlds], scope=SCOPE
    ), world


def build(out: Path):
    pack, world = make_pack()
    wf = Workflow(stable_uuid(NAME))

    def note(x, w, title, body, step, center, *, h=254, z=0.65, icon="info-circle"):
        return wf.add(
            "WP_Note",
            (x, 30),
            (w, h),
            title=title,
            widgets={
                "wp_note": note_value(
                    body,
                    tone="step" if step else "icon",
                    step=step or 1,
                    icon=icon,
                    bookmark=view(
                        center, 470 if step else 385, z, str(step) if step else "", step
                    ),
                )
            },
        )

    note(
        -780,
        700,
        "Start here · Lantern Fox",
        """### One lantern. Four worlds.

Make four coordinated fantasy postcards from **one** reusable bundle.

Choose a compatible SDXL checkpoint, then queue once. The sample lists are embedded; no library import is required.

[Add this workflow's lists to my library](wp:library){button pi-download}

| Key | Step |
|---|---|
| Alt+1 | Sweep the locations and build context |
| Alt+2 | Assemble image prompts and titles |
| Alt+3 | Choose a model and render |
| Alt+4 | Review and keep images |
| Alt+5 | Refine selected latents at 1.5× |
| Alt+6 | Save individual postcards and a labeled grid |

:pi-bookmark: Jump with the step shortcuts or the **Bookmarks** dock. Start here is a bookmark too.

[Explore the example workflows](docs:howto-examples){button pi-th-large}

**Tip:** Fixed prompt attributes are not an identity guarantee. The checkpoint still interprets each image independently.""",
        0,
        -430,
        h=710,
        z=0.72,
        icon="flag",
    )
    wf.group("1 · Lists and sweep", -30, -40, 1110, 1050, "#3f789e")
    note(
        0,
        1040,
        "1 · Sweep four locations",
        """**WP Context Loop** visits every Location option once with the other picks held. Open the nested example bundles in **WP Context**: Fixed Values describes the fox; Constraints exclude mismatched landmarks and palettes; Derivation sets lighting and the title; Combine joins the art direction.

[Context Loop](docs:wp-context-loop){button pi-th-large} [Constraints](docs:constraint){button pi-link} [Derivation](docs:derivation){button pi-sitemap}""",
        1,
        520,
        z=0.78,
    )
    sweep = {
        "strategy": "hash_index",
        "override_seed": True,
        "iteration_var_name": "iteration",
        "bypass": False,
        "iteration_internal": True,
        "total_internal": True,
        "seed_locks": {},
        "bypass_frames": [],
        "sweep": {
            "enabled": True,
            "limit": 64,
            "hold_others": True,
            "axes": [
                {
                    "uid": uid_of(world, SCOPE),
                    "label": world.name,
                    "option_ids": [world.option_id(s[2]) for s in SCENES],
                }
            ],
        },
    }
    loop = wf.add(
        "WP_ContextLoop",
        (0, 350),
        (400, 460),
        title="Sweep · 4 worlds",
        widgets={
            "seed": 20261217,
            "control_after_generate": "fixed",
            "count": 4,
            "wp_context_loop_config": json.dumps(sweep),
        },
    )
    ctx = wf.add(
        "WP_Context",
        (460, 350),
        (580, 565),
        title="Lantern Fox · example pack",
        widgets={
            "seed": 1,
            "control_after_generate": "fixed",
            "wp_modules": context_value(pack, salt=SCOPE),
        },
    )
    wf.link(loop, "context", ctx, "upstream")
    wf.group("2 · Compose and inspect", 1120, -40, 1130, 1320, "#427e72")
    note(
        1150,
        1070,
        "2 · Assemble two streams",
        """The image assembler resolves the subject and art-direction variables into one prompt per world. The second assembler resolves the **short title**; it travels with the matching image through the picker.

Edit the prompt here without duplicating any lists. The **WP Debug** node shows every resolved variable and the decision trace, including why the conditional lighting rule fired.

[Prompt Assembler](docs:wp-prompt-assembler){button pi-pencil}""",
        2,
        1685,
        z=0.76,
    )
    asm = wf.add(
        "WP_PromptAssembler",
        (1150, 350),
        (520, 600),
        title="Image prompt",
        widgets={"template": POS, "negative_template": NEG},
    )
    lab = wf.add(
        "WP_PromptAssembler",
        (1730, 350),
        (490, 470),
        title="Postcard label",
        widgets={"template": "$world_title", "negative_template": ""},
    )
    wf.link(ctx, "context", asm, "context")
    wf.link(
        ctx,
        "context",
        lab,
        "context",
        via=wf.route((1094, 975), (1705, 975), (1705, 380)),
    )
    debug = wf.add("WP_Debug", (1730, 850), (490, 395), title="Inspect the decisions")
    wf.link(
        ctx,
        "context",
        debug,
        "context",
        via=wf.route((1094, 1255), (1705, 1255), (1705, 880)),
    )
    wf.group("3 · Render postcards", 2290, -40, 1510, 1320, "#88714c")
    note(
        2320,
        1450,
        "3 · Pick a checkpoint and queue",
        """Select any compatible **SDXL** checkpoint from your installation. This preview was generated on WAI Illustrious v17, 832×1216, Euler ancestral, 24 steps and CFG 5. The fixed sampler seed makes the comparison easier to interpret.

Queue once to render the four scene variations. The Image Filter opens afterward.""",
        3,
        3040,
        z=0.59,
    )
    ck = wf.add(
        "CheckpointLoaderSimple",
        (2320, 350),
        (510, 120),
        title="SDXL checkpoint",
        widgets={"ckpt_name": "Illustrious\\waiIllustriousSDXL_v170.safetensors"},
    )
    pos = wf.add(
        "CLIPTextEncode",
        (2320, 535),
        (510, 220),
        title="Positive conditioning",
        widgets={"text": ""},
    )
    neg = wf.add(
        "CLIPTextEncode",
        (2320, 805),
        (510, 220),
        title="Negative conditioning",
        widgets={"text": ""},
    )
    latent = wf.add(
        "EmptyLatentImage",
        (2320, 1080),
        (510, 135),
        widgets={"width": 832, "height": 1216, "batch_size": 1},
    )
    ks = wf.add(
        "KSampler",
        (2890, 350),
        (425, 490),
        widgets={
            "seed": 0,
            "control_after_generate": "fixed",
            "steps": 24,
            "cfg": 5,
            "sampler_name": "euler_ancestral",
            "scheduler": "normal",
            "denoise": 1,
        },
    )
    dec = wf.add("VAEDecode", (3380, 350), (380, 100))
    wf.link(
        asm,
        "prompt",
        pos,
        "text",
        via=wf.route((1690, 1015), (2280, 1015), (2280, 605)),
    )
    wf.link(
        asm,
        "negative",
        neg,
        "text",
        via=wf.route((1700, 1050), (2265, 1050), (2265, 875)),
    )
    wf.link(ck, "MODEL", ks, "model")
    wf.link(
        ck,
        "CLIP",
        pos,
        "clip",
        via=wf.route((2850, 400), (2850, 500), (2300, 500), (2300, 565)),
    )
    wf.link(
        ck,
        "CLIP",
        neg,
        "clip",
        via=wf.route((2860, 410), (2860, 785), (2300, 785), (2300, 835)),
    )
    wf.link(pos, "CONDITIONING", ks, "positive")
    wf.link(neg, "CONDITIONING", ks, "negative")
    wf.link(latent, "LATENT", ks, "latent_image")
    wf.link(ks, "LATENT", dec, "samples")
    wf.link(ck, "VAE", dec, "vae", via=wf.route((2840, 320), (3350, 320), (3350, 410)))
    wf.group("4 · Review and select", 3840, -40, 650, 1050, "#865994")
    note(
        3870,
        590,
        "4 · Review the four candidates",
        """**WP Image Filter** pauses the queue. Pick the postcards you want, or select **Keep all** to reproduce the full gallery. Their titles and prompt text stay aligned with the images.

Latents, conditioning, prompt text and labels travel with the selected frames. You can edit prompts in the picker before refinement. The 10-minute timeout keeps all images.

[Image Filter](docs:wp-image-filter){button pi-images}""",
        4,
        4165,
        z=0.77,
    )
    picker = wf.add(
        "WP_ImageFilter",
        (3870, 350),
        (590, 575),
        title="Pick your postcards",
        widgets={
            "wp_image_filter": json.dumps(
                {
                    "mode": "pause",
                    "send_as": "same_shape",
                    "timeout": 600,
                    "on_timeout": "keep_all",
                }
            )
        },
    )
    wf.link(dec, "IMAGE", picker, "images")
    # Keep the draft latents AND conditionings aligned; re-encode any picker edits.
    wf.link(
        ks,
        "LATENT",
        picker,
        "latent",
        via=wf.route((3340, 925), (3830, 925), (3830, 405)),
    )
    wf.link(
        pos,
        "CONDITIONING",
        picker,
        "positive",
        via=wf.route((2865, 1430), (3820, 1430), (3820, 455)),
    )
    wf.link(
        neg,
        "CONDITIONING",
        picker,
        "negative",
        via=wf.route((2855, 1460), (3810, 1460), (3810, 480)),
    )
    wf.link(
        ck,
        "CLIP",
        picker,
        "clip",
        via=wf.route((2845, 1490), (3830, 1490), (3830, 605)),
    )
    # Keep labels, contexts and prompt metadata aligned with the selected images.
    wf.link(
        lab,
        "prompt",
        picker,
        "extra_1",
        via=wf.route((2235, 1300), (3820, 1300), (3820, 555)),
    )
    wf.link(
        asm,
        "prompt",
        picker,
        "positive_text",
        via=wf.route((1680, 1330), (3810, 1330), (3810, 480)),
    )
    wf.link(
        asm,
        "negative",
        picker,
        "negative_text",
        via=wf.route((1690, 1360), (3800, 1360), (3800, 505)),
    )
    wf.link(
        ctx,
        "context",
        picker,
        "context",
        via=wf.route((1085, 1390), (3790, 1390), (3790, 530)),
    )
    wf.group("5 · Refine selected postcards", 4530, -40, 1330, 1050, "#88714c")
    note(
        4560,
        1270,
        "5 · Refine only your picks",
        """The picker forwards **only the selected latents**. Upscale them 1.5×, then refine at 0.30 denoise with a second KSampler. This produces 1248×1824 postcards without needing an external upscale model.

If you edit a prompt in the Image Filter, its CLIP conditioning is re-encoded before the second pass. Deselect images you don't want to spend GPU time refining.""",
        5,
        5190,
        z=0.65,
    )
    up = wf.add(
        "LatentUpscaleBy",
        (4560, 350),
        (360, 140),
        title="Latent · 1.5×",
        widgets={"upscale_method": "bislerp", "scale_by": 1.5},
    )
    refine = wf.add(
        "KSampler",
        (4980, 350),
        (420, 490),
        title="Refine selected latents",
        widgets={
            "seed": 0,
            "control_after_generate": "fixed",
            "steps": 16,
            "cfg": 5,
            "sampler_name": "euler_ancestral",
            "scheduler": "normal",
            "denoise": 0.30,
        },
    )
    final_decode = wf.add(
        "VAEDecode", (5460, 350), (360, 100), title="Decode refined postcards"
    )
    wf.link(picker, "latent", up, "samples")
    wf.link(up, "LATENT", refine, "latent_image")
    wf.link(
        picker,
        "positive",
        refine,
        "positive",
        via=wf.route((4510, 985), (4950, 985), (4950, 405)),
    )
    wf.link(
        picker,
        "negative",
        refine,
        "negative",
        via=wf.route((4505, 1015), (4940, 1015), (4940, 430)),
    )
    wf.link(
        ck,
        "MODEL",
        refine,
        "model",
        via=wf.route((2860, 1520), (4960, 1520), (4960, 380)),
    )
    wf.link(refine, "LATENT", final_decode, "samples")
    wf.link(
        ck,
        "VAE",
        final_decode,
        "vae",
        via=wf.route((2870, 1550), (5440, 1550), (5440, 415)),
    )
    wf.group("6 · Make the gallery", 5900, -40, 1120, 1050, "#427e72")
    note(
        5930,
        1060,
        "6 · Save images and grid",
        """The **refined** images are saved individually. **WP Label Grid** uses the titles forwarded by the picker to build a single labeled contact sheet.

Find both in your ComfyUI output folder under **WildcardPipeline**.

[Label Grid](docs:wp-label-grid){button pi-th-large}""",
        6,
        6460,
        z=0.72,
    )
    grid = wf.add(
        "WP_LabelGrid",
        (5930, 350),
        (520, 575),
        title="Four Worlds · labeled gallery",
        widgets={
            "wp_label_grid": json.dumps(
                {
                    "label": "",
                    "position": "below",
                    "align": "center",
                    "font": "default",
                    "font_size": 0,
                    "text_color": "#ffffff",
                    "label_color": "#101521",
                    "grid": True,
                    "arrange": "columns",
                    "columns": 4,
                    "rows_from": "none",
                    "row_headers": "",
                    "columns_from": "none",
                    "column_headers": "",
                    "title": "Lantern Fox · Four Worlds",
                    "gap": 8,
                    "margin": 16,
                    "background": "#101521",
                    "header_color": "#ffffff",
                    "cell_width": 768,
                }
            )
        },
    )
    save = wf.add(
        "SaveImage",
        (6510, 350),
        (480, 260),
        title="Save selected postcards",
        widgets={"filename_prefix": "WildcardPipeline/LanternFox_Refined"},
    )
    save_grid = wf.add(
        "SaveImage",
        (6510, 670),
        (480, 290),
        title="Save the labeled grid",
        widgets={"filename_prefix": "WildcardPipeline/LanternFox_RefinedGrid"},
    )
    wf.link(final_decode, "IMAGE", grid, "images")
    wf.link(
        picker,
        "extra_1",
        grid,
        "labels",
        via=wf.route((4505, 1580), (5890, 1580), (5890, 420)),
    )
    wf.link(
        final_decode,
        "IMAGE",
        save,
        "images",
        via=wf.route((5880, 980), (6485, 980), (6485, 380)),
    )
    wf.link(grid, "grid", save_grid, "images")
    out.mkdir(parents=True, exist_ok=True)
    wf.save(out / (NAME + ".json"), (0.73, 810, 90))
    return pack


if __name__ == "__main__":
    import sys

    build(
        Path(sys.argv[1])
        if len(sys.argv) > 1
        else Path(__file__).resolve().parents[2] / "example_workflows"
    )

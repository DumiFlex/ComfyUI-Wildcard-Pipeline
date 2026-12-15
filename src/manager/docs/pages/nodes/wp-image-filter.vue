<script setup lang="ts">
import DocPage from "../../../components/docs/DocPage.vue";
import DocSection from "../../../components/docs/DocSection.vue";
import DocUseWhen from "../../../components/docs/DocUseWhen.vue";
import Banner from "@/kit/Banner.vue";
import DocFlow from "../../../components/docs/DocFlow.vue";
import DocKeyList from "../../../components/docs/DocKeyList.vue";
import DocFields from "../../../components/docs/DocFields.vue";
import CrossLinks from "../../../components/docs/CrossLinks.vue";
import DocFigureText from "../../../components/docs/DocFigureText.vue";
import DocImage from "../../../components/docs/DocImage.vue";
import DocAnnotated from "../../../components/docs/DocAnnotated.vue";
import Kbd from "@/kit/Kbd.vue";
import picksDiagram from "../../images/how-picks-carry-over.webp";

const modes = [
  { term: "Grid", kbd: "G", desc: "Pick fast. Click an image or press Space over it; Ctrl+A picks everything; a frame says how many of its images are picked, and its Pick frame button picks them all. Tile size S, M, L or Fit (F, as big as the picker allows). Picked only hides what you left out (remembered; it waits until something is picked). Same in every frame picks the 1st, 2nd … image of every frame at once. Double-click an image or click its frame to open it in Detail. Each image's label sits under it; click it to rename. When a run mixes sizes or shapes, every tile takes the shape most images share and the others fit inside it, so rows line up; each tile then says its size (1216 × 832)." },
  { term: "Detail", kbd: "D", desc: "One image next to its size, seed and label (click to rename), with Pick / Picked (P), Compare (C) and Pick frame at the top of the side panel and three tabs under them: Values, Prompt and Mask. Each value is marked in the prompt in its own colour (the same colour in Values); hover a mark to see which variable set it (a value a prompt cleaner reordered is marked piece by piece). Values lists what the prompt uses first, with a search box and a Hide on/off switches box (remembered); while comparing, the values that differ from the pinned image head the list (old → new). Prompt and negative have copy buttons. Only what is wired shows. Every image is scaled to fill the same space, whatever its size, so stepping never moves the buttons. ←/→ step, and so do the mouse wheel and a click in the clear space beside the picture (left half back, right half on); Image N in every frame picks the same image of each frame; the strip under the picture groups a loop's images by frame and jumps to any image. C compares two images with a slider, M paints a mask." },
  { term: "Zoom", kbd: "Z", desc: "Only the picture, and the picker grows to the whole window (back to its usual size in Grid and Detail), at Fit, 100%, 200% or any level between (− / +, keys 0 1 2). Scroll zooms toward the mouse, drag moves, double-click goes to 100% at that spot. Zoomed in, a mini-map shows where you are (click or drag it to move); the bar fades while the mouse is still. F (or the fullscreen button) fills the screen, with the frame's images, where you are (3 / 8), Pick and Keep picked along the bottom. ←/→, the ‹ › on the edges, Shift+scroll and a click in the clear space beside the picture (left half back, right half on) step to the next image and keep the zoom and the spot; when it has another size, the zoom keeps the spot the same size on screen, and the image swaps in only once it has loaded. The label says Picked once picked. C pins the image and the next one shows beside it, locked to the same zoom and spot." },
];

const keys = [
  { term: "Keep", kbd: "Enter", desc: "Keep the picks and let the run go on." },
  { term: "Step back", kbd: "Esc", desc: "Step back a mode: Zoom to Detail, Detail to Grid. From Grid it tucks the picker away; a waiting pill at the bottom of the screen opens it again, picks intact. The × in the header tucks it away from any mode." },
];

</script>

<template>
  <DocPage
    group="Nodes"
    title="WP Image Filter"
    icon="pi pi-filter"
    tone="node"
    node-id="WP_ImageFilter"
    blurb="Pause the run, pick the images worth keeping, and send only those on, with their own prompts and conditioning."
  >
    <DocSection title="What it's for">
      <p>
        Upscaling every image of a batch costs time on the ones you'd throw away. Put
        <b>WP Image Filter</b> between the first KSampler and the upscaler: the run stops there,
        a picker shows every image, and only the ones you pick continue. Everything that belongs
        to an image travels with it, so the upscaler gets each picked image's own latent,
        conditioning and prompt.
      </p>
      <DocUseWhen
        :good="[
          'A human pick before an expensive second pass (hires, upscale, detailer, video)',
          'Curating a sweep grid',
          'Inpainting a picked image in the same run',
        ]"
        :better="[
          'Unattended runs: the queue waits while the picker is open. Set it to pass all, or give it a timeout',
        ]"
      />
    </DocSection>

    <DocSection title="Where it goes">
      <DocFlow figure="wp-image-filter-flow"
        :stages="[
          { icon: 'pi pi-images', name: 'KSampler + VAE Decode', sub: 'images, latent', tone: 'neutral' },
          { icon: 'pi pi-filter', name: 'WP Image Filter', sub: 'you pick', tone: 'node' },
          { icon: 'pi pi-arrow-up-right', name: 'Upscaler', sub: 'picked only', tone: 'neutral' },
        ]"
        :arrows="['images + prompts', 'picks']"
        caption="Wire the same conditioning and prompt text through the filter that the upscaler would otherwise take from the start."
      />
      <Banner tone="info" note>
        With a <b>Context Loop</b>, every iteration is a frame. The picker groups images by frame,
        and the prompt, conditioning and Context of a frame are kept only when one of its images is.
        A WP Context after the filter that keeps a value across frames (a counter, <code>$name.prev</code>)
        sees only the frames you kept, so the count runs on over them: keep the counter before the
        filter when it should count every frame.
      </Banner>
    </DocSection>

    <DocSection title="Inputs &amp; outputs">
      <p>Every input has a matching output. Connect only what you need.</p>
      <DocFields node="WP_ImageFilter" group="ports" />
    </DocSection>

    <DocSection title="The picker">
      <p>
        The picker has three modes, switched at the top or with <Kbd keys="G" size="sm" />, <Kbd keys="D" size="sm" /> and
        <Kbd keys="Z" size="sm" />.
        The window keeps its size in every mode, the pick count and the Keep buttons stay in the
        footer, and the picker opens in the mode you left it in. With a timeout, the footer counts down; click it to add 1, 5, 10 or 30 minutes and the node waits that much longer.
      </p>
      <DocImage
        src="images/docs/wp-image-filter-picker.png"
        ratio="1720 / 860"
        caption="Grid: six loop frames of two images each, at tile size M. Three images are picked."
      />
      <DocKeyList :items="modes" />
      <DocImage
        src="images/docs/wp-image-filter-zoom.png"
        ratio="1720 / 860"
        caption="Zoom on the hand in frame #5 at 200%. The mini-map shows where you are and the label says the image is picked. Step with the arrow keys and the next image opens on the same spot."
      />
      <DocKeyList :items="keys" />
      <p>
        <b>Keep all</b> sends everything on. <b>Stop branch</b> stops the nodes after this one;
        the rest of the run finishes normally. Cancelling the run closes the picker.
      </p>
      <Banner tone="info" note>
        A short chime plays when the picker opens, and the tab title starts with
        <b>● Pick images</b> while something waits, so you notice from another tab. Turn the chime
        off with <b>Image Filter sound</b> in Settings; turn on <b>Image Filter desktop
        notification</b> to also get a system notification while the tab is in the background.
      </Banner>
    </DocSection>

    <DocSection title="Labels, sweep grid and Send to Loop">
      <p>
        With a <b>Context Loop</b>, each frame is labelled with its number and the options its
        sweep pinned (for example <code>#3 · red · pencil</code>). Hover a label to see the
        frame's seed and prompt. A sweep of two or more wildcards opens in Grid as a <b>table</b>. The bar above it picks
        which wildcard goes on <b>Rows</b> and which on <b>Columns</b> (⇄ swaps them); any others
        <b>Split by</b>, one small grid per value. Click a row, column or group name to pick all of
        it. <b>Layout › Frames</b> switches back to the list.
      </p>
      <DocImage
        src="images/docs/wp-image-filter-grid.png"
        ratio="1720 / 644"
        caption="A sweep of $time × $medium × $mood as a table: rows and columns, split by $mood."
      />
      <p>
        <b>Send to Loop</b> writes your picks back to the loop: the picked frames' seeds are
        locked (when the loop overrides seeds) and every other frame is bypassed, so the next run
        repeats only what you kept.
      </p>
    </DocSection>

    <DocSection title="Label each image">
      <p>
        Every image has a label, and the <code>labels</code> output sends them in step with
        <code>images</code>, one per item. By default a label is the frame number (the loop's
        number with a Context Loop), the options its sweep pinned, then the image number when the
        frame has several: <code>#3 · red · pencil · 2</code>.
      </p>
      <ul>
        <li>Rename an image under its tile in <b>Grid</b>, or under its title in <b>Detail</b>.
          Clear the name to get the default back.</li>
        <li>With <b>Same shape</b> an item holds a frame's picks together, so its label has one
          line per image.</li>
        <li><b>Pass all</b> labels images <code>#3 · 2</code> (no picker, so no option names), and
          <b>Reuse last picks</b> keeps the names from the last pause.</li>
      </ul>
      <DocImage
        src="images/docs/wp-image-filter-labels.png"
        ratio="1720 / 860"
        caption="Grid with a label under every image: the frame number, the swept option and the image number, and one image renamed."
      />
    </DocSection>

    <DocSection title="Refine before it goes on">
      <p>
        In <b>Detail</b>, the side panel edits the frame's positive and negative prompt and
        paints a mask for a refine pass. Edits travel with the picks; tiles show ✎ for an edited
        prompt and ◐ for a painted mask.
      </p>
      <ul>
        <li>An edited prompt replaces the text output. Wire a <b>CLIP</b> into the filter's
          <code>clip</code> input and the conditioning is re-encoded to match; without one the
          conditioning stays as it was, and the panel says so.</li>
        <li>With <b>Same shape</b> a frame's picks go on together, so a prompt edit covers the
          whole frame. With <b>One per image</b> it covers just that image.</li>
        <li>A painted mask goes to the <code>masks</code> output, resized to the image. Images you
          don't paint keep the incoming mask, or an empty one when nothing is wired in. Once
          painted, the Mask tab previews it: <b>Over image</b> tints the masked part, <b>Mask only</b>
          shows it white on black, as the output sends it.</li>
      </ul>
      <DocImage
        src="images/docs/wp-image-filter-refine.png"
        ratio="1720 / 860"
        caption="Detail on frame 3: Pick, Compare and Pick frame at the top, then the Prompt tab with each value marked in its own colour (hovering one says which variable set it) and the negative. The strip below groups the images by frame."
      />
      <figure class="wp-doc-figure">
        <img :src="picksDiagram" alt="How the picks carry over: images, latents, masks, conditioning and prompt text of picked frames go on; an edited prompt is re-encoded and a painted mask goes to the masks output." loading="lazy">
      </figure>
      <DocFigureText figure="images/how-picks-carry-over.webp" caption="How the picks carry over" />
    </DocSection>

    <DocSection title="Paint a mask">
      <p>
        <b>M</b> or <b>Paint</b> on the Mask tab opens the painter over the image. A mask is not just
        on or off: each pixel can be part-way masked, and inpainting changes those parts less, so
        soft edges blend in without a seam.
      </p>
      <ul>
        <li><b>Brush</b> paints where you drag. <b>Lasso</b>: drag around an area and let go to fill
          it. <b>Fill</b>: click to fill the area under the pointer, up to the lines you painted
          (paint an outline, then fill its inside), or click a painted area to take all of it.</li>
        <li><b>Paint</b> adds to the mask and <b>Erase</b> takes it away, with any tool (<b>X</b>
          swaps).</li>
        <li><b>Size</b> is the brush (<b>[</b> and <b>]</b> change it). <b>Hardness</b> softens the
          edge of the brush, lasso and fill; at 0% the edge fades over half the brush size.
          <b>Strength</b> masks part-way: one stroke at 50% stays 50% where it crosses itself, and a
          second stroke adds on top.</li>
        <li>A ring under the mouse is the brush at its real size (dashed when erasing, with a
          dotted inner ring where a soft edge starts).</li>
        <li><b>Undo</b> and <b>Redo</b> (Ctrl+Z, Ctrl+Shift+Z) step through strokes, Invert and
          Clear while the painter is open.</li>
      </ul>
      <Banner tone="warn" note>
        Wire the <code>masks</code> output into a <b>Set Latent Noise Mask</b> on the filter's own
        <code>latent</code>, not behind an <b>Upscale Latent</b>. The sampler keeps every part you
        didn't paint exactly as it gets it, and an upscaled latent left as it is decodes blocky. To
        refine and upscale, upscale after the masked pass.
      </Banner>
      <DocImage
        src="images/docs/wp-image-filter-mask.png"
        ratio="1720 / 860"
        caption="The painter: a soft brush stroke at the top, an outline filled with Fill, and a soft-edged Lasso on the right. The side panel has the tools, Paint / Erase, Size, Hardness and Strength, then Undo, Redo, Invert and Clear."
      />
    </DocSection>

    <DocSection title="Settings on the node">
      <DocAnnotated
        src="images/docs/wp-image-filter.png"
        ratio="1720 / 860"
        caption="WP Image Filter after a run of four frames with two images each: three were picked, and only those reach the Preview Image."
      />
      <DocFields node="WP_ImageFilter" group="settings" />
      <p>The <b>Last run</b> strip under the settings shows what the last run kept.</p>
    </DocSection>

    <DocSection title="Works with">
      <CrossLinks
        :links="[
          { id: 'wp-context-loop', label: 'WP Context Loop', icon: 'pi pi-replay', tone: 'node' },
          { id: 'wp-prompt-assembler', label: 'WP Prompt Assembler', icon: 'pi pi-align-left', tone: 'node' },
          { id: 'wp-seed-list', label: 'WP Seed List', icon: 'pi pi-clone', tone: 'node' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>

<style scoped>
.wp-doc-figure { margin: 12px 0 0; }
.wp-doc-figure img { display: block; max-width: 100%; height: auto; border-radius: min(8px, var(--wp-radius-cap, 999px)); border: 1px solid var(--wp-border); }
</style>

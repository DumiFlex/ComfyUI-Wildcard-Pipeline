<script setup lang="ts">
/** A still of a mascot in an outfit and a colour, or of one of its snacks. */
import { computed, onMounted, ref, watch } from "vue";
import { paint, type Pack, type Picture } from "../../mascots/player/pixel-mascots.mjs";

const props = withDefaults(defineProps<{
  pack: Pack;
  /** Draw this snack instead of the mascot. */
  thing?: string;
  anim?: string;
  wear?: string;
  colour?: string;
  /** The longest side, in px. */
  size?: number;
}>(), { thing: "", anim: "", wear: "plain", colour: "", size: 64 });

const canvas = ref<HTMLCanvasElement | null>(null);

/** Cut to the body: a drawing has a lot of room around it for its tricks. */
function portrait(): Picture {
  const { pack } = props;
  const id = pack.anims[props.anim] ? props.anim : pack.states.idle[0];
  const full = pack.draw(id, Math.floor(pack.total(id) * 0.55), pack.dress(props.wear, props.colour));
  const w = Math.min(pack.W, pack.body.w + 22);
  const h = Math.min(pack.feet.y + 2, pack.body.h + 22);
  const x0 = Math.max(0, Math.min(pack.W - w, Math.round(pack.feet.x - w / 2)));
  const y0 = pack.feet.y + 2 - h;
  const px = Array.from({ length: w * h }, (_, i) => full[(Math.floor(i / w) + y0) * pack.W + (i % w) + x0] ?? null);
  return { w, h, px };
}

const picture = computed(() => (props.thing ? props.pack.thing(props.thing, 0) : portrait()));
/** Half steps keep the pixels even on a normal and on a sharp screen. */
const scale = computed(() => Math.max(1, Math.floor((props.size / Math.max(picture.value.w, picture.value.h)) * 2) / 2));

function draw(): void {
  const { w, h, px } = picture.value;
  if (canvas.value) paint(canvas.value, w, h, px);
}
onMounted(draw);
watch(picture, draw, { flush: "post" });
</script>

<template>
  <canvas
    ref="canvas"
    class="wp-mascot-pic"
    aria-hidden="true"
    :style="{ width: `${picture.w * scale}px`, height: `${picture.h * scale}px` }"
  />
</template>

<style scoped>
.wp-mascot-pic { display: block; margin: 0 auto; image-rendering: pixelated; }
</style>

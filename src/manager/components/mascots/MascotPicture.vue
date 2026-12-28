<script setup lang="ts">
/** A still of a mascot in an outfit and a colour, or of one of its snacks or achievements. */
import { computed, onMounted, ref, watch } from "vue";
import { paint, sharp, tidy, type Metal, type Pack, type Picture } from "../../mascots/player/pixel-mascots.mjs";

const props = withDefaults(defineProps<{
  pack: Pack;
  /** Draw this snack instead of the mascot. */
  thing?: string;
  /** Draw this achievement's icon instead of the mascot, in grey until it is `got`: "bronze", "silver" or "gold". */
  badge?: string;
  got?: Metal | "";
  anim?: string;
  wear?: string;
  colour?: string;
  /** The longest side it may have, in px. */
  size?: number;
  /** How large a drawn pixel is, instead of as large as fits: for pictures you compare. */
  zoom?: number;
}>(), { thing: "", badge: "", got: "", anim: "", wear: "plain", colour: "", size: 64, zoom: 0 });

const canvas = ref<HTMLCanvasElement | null>(null);

/** Cut to what is drawn, without the loose smoke or sparks that would make it small. A frame of a fixed size cuts off tails, hats and whatever a scene brings. */
function portrait(): Picture {
  const { pack } = props;
  const id = pack.anims[props.anim] ? props.anim : pack.states.idle[0];
  const full = tidy(pack, pack.draw(id, Math.floor(pack.total(id) * 0.55), pack.dress(props.wear, props.colour)));
  let [x0, y0, x1, y1] = [pack.W, pack.H, -1, -1];
  full.forEach((colour, i) => {
    if (!colour) return;
    const x = i % pack.W;
    const y = Math.floor(i / pack.W);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  });
  if (x1 < 0) return { w: 1, h: 1, px: [null] };
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  return { w, h, px: Array.from({ length: w * h }, (_, i) => full[(Math.floor(i / w) + y0) * pack.W + (i % w) + x0] ?? null) };
}

const picture = computed(() => {
  if (props.badge) return props.pack.badge(props.badge, props.got);
  return props.thing ? props.pack.thing(props.thing, 0) : portrait();
});
/** Half steps keep the pixels even on a normal and on a sharp screen. */
const scale = computed(() => props.zoom || Math.max(0.5, Math.floor((props.size / Math.max(picture.value.w, picture.value.h)) * 2) / 2));

function draw(): void {
  const { w, h, px } = picture.value;
  if (!canvas.value) return;
  paint(canvas.value, w, h, px);
  sharp(canvas.value, scale.value);
}
onMounted(draw);
watch([picture, scale], draw, { flush: "post" });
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

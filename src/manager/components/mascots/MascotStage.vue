<script setup lang="ts">
/**
 * A mascot on a small stage: the season's landscape, by day in light mode and
 * by night in dark mode, with the mascot alive in the middle in what it wears
 * or tries on. It plays what `act()` asks for in between. The slot is the
 * plate at the top left.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import { act, cue, type Cue } from "../../mascots/acting";
import { GROUND_PX, landscape } from "../../mascots/landscape";
import { paint, sharp, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { useUiStore } from "../../stores/uiStore";

const props = defineProps<{ pack: Pack; wear: string; colour: string; name: string }>();
const emit = defineEmits<{ (e: "poke"): void }>();

/** The size of one drawn pixel of the mascot. */
const UNIT = 2;
const ui = useUiStore();
const land = ref<HTMLCanvasElement | null>(null);
const actor = ref<HTMLCanvasElement | null>(null);

function scenery(): void {
  if (land.value) landscape(land.value, ui.resolvedTheme === "dark");
}
watch(() => ui.resolvedTheme, scenery, { flush: "post" });

interface Act { anim: string; frame: number; opts: Cue["opts"]; asked: boolean }
function idle(): Act {
  const l = props.pack.states.idle;
  return { anim: (Math.random() < 0.7 ? undefined : l[Math.floor(Math.random() * l.length)]) ?? l[0], frame: 0, opts: {}, asked: false };
}
let now = idle();
let timer: ReturnType<typeof setTimeout> | undefined;
let sized: ResizeObserver | undefined;
const still = (): boolean => ui.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;

function draw(): void {
  const { pack } = props;
  if (!actor.value) return;
  const dress = pack.dress(now.opts.wear ?? props.wear, props.colour);
  paint(actor.value, pack.W, pack.H, pack.draw(now.anim, Math.min(now.frame, pack.total(now.anim) - 1), { ...dress, ...now.opts, cycles: 1 }));
  sharp(actor.value, UNIT);
}
function step(): void {
  const { pack } = props;
  if (still()) {
    // One picture of what it was asked for, then it stands there again.
    if (now.asked) now = idle();
  } else if (!document.hidden) {
    now.frame += 1;
    if (now.frame >= pack.total(now.anim)) now = idle();
  }
  draw();
  timer = setTimeout(step, still() ? 1000 : 1000 / pack.fps(now.anim));
}
function restart(wait: number): void {
  clearTimeout(timer);
  draw();
  timer = setTimeout(step, wait);
}
watch(() => props.pack.id, () => { now = idle(); restart(100); }, { flush: "post" });
watch([() => props.wear, () => props.colour], draw, { flush: "post" });
watch(cue, (c) => {
  const { pack } = props;
  if (!c || c.pet !== pack.id || !pack.anims[c.anim]) return;
  now = { anim: c.anim, opts: c.opts, asked: true, frame: c.opts.skip ? pack.intro(c.anim) : 0 };
  if (still()) now.frame = Math.floor(pack.total(c.anim) * 0.55);
  restart(still() ? 1800 : 1000 / pack.fps(c.anim));
});

onMounted(() => {
  scenery();
  if (land.value && typeof ResizeObserver !== "undefined") {
    sized = new ResizeObserver(scenery);
    sized.observe(land.value);
  }
  restart(1000 / props.pack.fps(now.anim));
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  sized?.disconnect();
});

/** The canvas has room for everything it does; its feet stand right of the middle, clear of the plate. */
const place = computed(() => {
  const { W, H, feet } = props.pack;
  return {
    width: `${W * UNIT}px`,
    height: `${H * UNIT}px`,
    marginLeft: `${-feet.x * UNIT}px`,
    bottom: `${GROUND_PX - (H - feet.y) * UNIT}px`,
  };
});
const reach = computed(() => ({
  width: `${(props.pack.body.w + 8) * UNIT}px`,
  height: `${(props.pack.body.h + 6) * UNIT}px`,
  bottom: `${GROUND_PX - 4}px`,
}));
function poke(): void {
  act(props.pack, "tap");
  emit("poke");
}
</script>

<template>
  <div class="wp-mascot-stage" data-test="mascot-stage">
    <div v-if="$slots.default" class="wp-mascot-stage__plate"><slot /></div>
    <canvas ref="land" class="wp-mascot-stage__land" aria-hidden="true" />
    <canvas ref="actor" class="wp-mascot-stage__actor" aria-hidden="true" :style="place" />
    <Button variant="ghost" class="wp-mascot-stage__poke" :style="reach" :aria-label="`Pet ${name}`" hint="" data-test="mascot-poke" @click="poke" />
  </div>
</template>

<style scoped>
.wp-mascot-stage { position: relative; flex: none; height: 176px; overflow: hidden; }
.wp-mascot-stage__land { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
.wp-mascot-stage__actor { position: absolute; left: 60%; image-rendering: pixelated; pointer-events: none; }
.wp-mascot-stage .wp-mascot-stage__poke { position: absolute; left: 60%; translate: -50% 0; background: none; }
.wp-mascot-stage__plate {
  position: absolute; z-index: 1; top: var(--wp-space-4); left: var(--wp-space-4); max-width: calc(100% - 2 * var(--wp-space-4));
  padding: var(--wp-space-3) var(--wp-space-4); border: 1px solid var(--wp-border); border-radius: var(--wp-radius);
  background: color-mix(in oklab, var(--wp-bg-1) 93%, transparent);
}
</style>

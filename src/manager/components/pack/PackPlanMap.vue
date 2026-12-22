<script setup lang="ts">
/**
 * PackPlanMap — the plan drawn as a map: items as boxes, the rules between
 * them as labelled lines (`utils/pack-map.ts`). A click on a box or a line
 * opens that item's editor under the map, the same one the list opens. A
 * graph plan also shows one prompt in outline, picked by its rules.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import Chip from "@/kit/Chip.vue";
import FlowMap from "@/kit/FlowMap.vue";
import { kindColour } from "@/kit/kind-colour";
import PackItemEditor from "./PackItemEditor.vue";
import { usePackBuilder } from "../../composables/usePackBuilder";
import { packMap, promptOutline } from "../../utils/pack-map";

const pb = usePackBuilder();
const open = ref("");
const turn = ref(0);

const map = computed(() => (pb.draft.value ? packMap(pb.draft.value, pb.removed.value) : { nodes: [], edges: [], loose: [] }));
const item = computed(() => pb.draft.value?.items.find((i) => i.key === open.value && !pb.removed.value.has(i.key)));
const outline = computed(() => (pb.draft.value ? promptOutline(pb.draft.value, turn.value) : []));

/** A variable's colour in the outline: its item's kind. */
function colour(name: string): string | undefined {
  if (!name) return undefined;
  const i = pb.draft.value?.items.find((x) => x.var === name);
  return kindColour(!i || i.kind === "template" || i.kind === "library" ? "wildcard" : i.kind);
}

function openEdge(id: string): void {
  const key = map.value.edges.find((e) => e.id === id)?.item ?? "";
  open.value = open.value === key ? "" : key;
}
</script>

<template>
  <div class="wp-pack-map" data-test="pack-plan-map">
    <FlowMap
      v-if="map.nodes.length"
      v-model:selected="open"
      :nodes="map.nodes"
      :edges="map.edges"
      max-height="560px"
      aria-label="How the plan's items fit together"
      @edge="openEdge"
    />
    <p v-else class="wp-pack-map__none">No rules between the items yet, so every pick is on its own.</p>
    <div v-if="map.loose.length" class="wp-pack-map__loose" data-test="pack-map-loose">
      <span class="wp-pack-map__label">On their own</span>
      <Chip
        v-for="i in map.loose"
        :key="i.key"
        size="sm"
        :disabled="i.existing"
        :pressed="open === i.key"
        @click="open = open === i.key ? '' : i.key"
      >{{ i.var ? `$${i.var}` : i.name }}</Chip>
    </div>
    <div v-if="item && !item.existing" class="wp-pack-map__edit" data-test="pack-map-edit">
      <div class="wp-pack-map__edit-head">
        <strong>{{ item.name }}</strong>
        <Button variant="ghost" size="sm" icon="times" aria-label="Close the editor" @click="open = ''" />
      </div>
      <PackItemEditor :key="item.key" :item="item" />
    </div>
    <div v-if="outline.length" class="wp-pack-map__outline" data-test="pack-map-outline">
      <div class="wp-pack-map__outline-head">
        <span class="wp-pack-map__label">One prompt in outline</span>
        <Button variant="ghost" size="sm" icon="pi-refresh" hint="Pick other kinds, still by the rules" data-test="pack-map-another" @click="turn++">Another</Button>
      </div>
      <p><template v-for="(p, n) in outline" :key="n"><template v-if="n">, </template><span :title="p.var ? `$${p.var}` : undefined" :style="{ color: colour(p.var) }">{{ p.text }}</span></template></p>
      <p class="wp-pack-map__hint">The real wording is written when you build the pack.</p>
    </div>
  </div>
</template>

<style scoped>
.wp-pack-map { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; min-width: 0; }
.wp-pack-map__none { margin: 0; padding: 16px; font-size: 13px; color: var(--wp-text-muted); text-align: center; border: 1px dashed var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); }
.wp-pack-map__loose { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wp-pack-map__label { font-size: 12px; color: var(--wp-text-dim); margin-right: 2px; }
.wp-pack-map__edit, .wp-pack-map__outline { border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); padding: 8px 12px; }
.wp-pack-map__edit-head, .wp-pack-map__outline-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.wp-pack-map__edit-head { font-size: 13px; }
.wp-pack-map__outline p { margin: 2px 0 0; font: 13px/1.6 var(--wp-font-mono); overflow-wrap: anywhere; }
.wp-pack-map__outline .wp-pack-map__hint { font: 12px/1.5 var(--wp-font-sans); color: var(--wp-text-dim); }
</style>

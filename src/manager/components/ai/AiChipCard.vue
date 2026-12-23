<script setup lang="ts">
/**
 * AiChipCard — the hover card of a chip in a chat message: what the item is
 * and holds, without leaving the chat. A chip for an item a card will make
 * shows what that card makes; a name several items share lists them, each
 * opening its own. Read-only, drawn with the change cards' pieces.
 *
 * `AiMessage` opens it after a moment on the chip; the Popover keeps it open
 * while the pointer is on the card.
 */
import { computed, inject, onMounted } from "vue";
import Button from "@/kit/Button.vue";
import Chip from "@/kit/Chip.vue";
import CopyButton from "@/kit/CopyButton.vue";
import Popover from "@/kit/Popover.vue";
import { KIND_ICON_MAP } from "../../../components/shared/kind-icons";
import type { AiChatRef } from "../../api/types";
import { useCardViewContext } from "../../composables/card-views/context";
import { useBundleStore } from "../../stores/bundleStore";
import { useModuleStore } from "../../stores/moduleStore";
import { useTemplateStore } from "../../stores/templateStore";
import { bundlesWith, chipCard, CHIP_PROPOSALS, kindLabel, libraryItem, proposedItem, sameNamed } from "../../utils/chip-card";
import { TWIN_NOTES } from "../../utils/twin-notes";
import AiCardView from "./AiCardView.vue";
import AiSyntax from "./AiSyntax.vue";
import AiOptionRow from "./views/AiOptionRow.vue";

const props = defineProps<{ open: boolean; anchor: HTMLElement; item: AiChatRef }>();
const emit = defineEmits<{ "update:open": [v: boolean]; go: [type: string, id: string] }>();

const modules = useModuleStore();
const bundles = useBundleStore();
const templates = useTemplateStore();
const context = useCardViewContext();
const twins = inject(TWIN_NOTES, null);
const proposals = inject(CHIP_PROPOSALS, null);

const lib = computed(() => ({ modules: modules.catalog, bundles: bundles.catalog, templates: templates.catalog }));
/** Each catalog is asked for once; a fresh copy costs no request. */
onMounted(() => {
  for (const s of [modules, bundles, templates]) void s.ensureCatalog().catch(() => undefined);
});

const several = computed(() => (props.item.id ? [] : sameNamed(lib.value, props.item.name)).map((s) => ({
  id: s.id, type: s.type, note: twins?.value.get(s.id) ?? (chipCard(s).facts.join(" · ") || `#${s.id}`),
})));
const loaded = computed(() => (props.item.type === "bundle" ? bundles : props.item.type === "template" ? templates : modules).catalogLoaded);
const names = computed(() => Object.fromEntries(modules.catalog.map((m) => [m.id, m.name])));

const card = computed(() => {
  if (!props.item.id) return null;
  const made = props.item.pending ? proposals?.(props.item.pending)?.proposal : undefined;
  const item = made ? proposedItem(made) : libraryItem(lib.value, props.item.id, props.item.type);
  return item && chipCard(item, context, { ...names.value, ...made?.names });
});
const homes = computed(() => (props.item.pending ? [] : bundlesWith(bundles.catalog, props.item.id)));
const homeText = computed(() => {
  const n = homes.value.length;
  if (!n) return "";
  return `In ${homes.value.slice(0, 2).join(", ")}${n > 2 ? ` and ${n - 2} more bundle${n === 3 ? "" : "s"}` : ""}`;
});
const reference = computed(() => (props.item.type === "wildcard" && !props.item.pending ? `@{${props.item.id}#${props.item.name}}` : ""));
const icon = (type: string): string => KIND_ICON_MAP[type as keyof typeof KIND_ICON_MAP] ?? "pi pi-circle";
</script>

<template>
  <Popover
    trigger="hover" role="group" data-test="ai-chip-card"
    :open="open" :anchor="anchor" :label="`About ${item.name}`" :max-height="420"
    @update:open="(v) => emit('update:open', v)"
  >
    <!-- The panel is teleported, so its own box is styled from here. -->
    <div class="wp-ai-chipcard__in">
      <template v-if="!item.id">
        <p class="wp-ai-chipcard__note">{{ several.length || item.shared || "Several" }} items are called {{ item.name }}, and the answer didn't say which.</p>
        <div class="wp-ai-chipcard__several">
          <Button
            v-for="s in several" :key="s.id" variant="ghost" size="sm" block class="wp-ai-chipcard__pick" data-test="ai-chip-card-pick"
            @click="emit('go', s.type, s.id)"
          >
            <i :class="icon(s.type)" aria-hidden="true" /><span>{{ kindLabel(s.type) }}</span><span class="wp-ai-chipcard__dim">{{ s.note }}</span>
          </Button>
        </div>
      </template>
      <template v-else-if="card">
        <header class="wp-ai-chipcard__head">
          <i :class="icon(item.type)" aria-hidden="true" /><strong>{{ card.name }}</strong>
          <span v-if="card.nsfw" class="wp-ai-chipcard__nsfw">NSFW</span>
        </header>
        <p class="wp-ai-chipcard__facts" data-test="ai-chip-card-facts">{{ [card.kind, ...card.facts].join(" · ") }}</p>
        <p v-if="item.pending" class="wp-ai-chipcard__note" data-test="ai-chip-card-pending">Not in your library yet. Apply its card to create it.</p>
        <p v-if="card.description" class="wp-ai-chipcard__about">{{ card.description }}</p>
        <div v-if="card.category || card.tags.length" class="wp-ai-chipcard__chips">
          <Chip v-if="card.category" :color="card.category.color" :icon="card.category.icon">{{ card.category.name }}</Chip>
          <Chip v-for="t in card.tags" :key="t">#{{ t }}</Chip>
        </div>
        <ul v-if="card.options.length" class="wp-ai-chipcard__rows">
          <li v-for="o in card.options" :key="o.id" data-test="ai-chip-card-option"><AiOptionRow :row="o" /></li>
        </ul>
        <ul v-else-if="card.children.length" class="wp-ai-chipcard__rows">
          <li v-for="(c, i) in card.children" :key="i" class="wp-ai-chipcard__child" data-test="ai-chip-card-child"><i :class="icon(c.type)" :title="kindLabel(c.type)" aria-hidden="true" /><AiSyntax :text="c.name" /></li>
        </ul>
        <AiCardView v-else-if="card.view" :view="card.view" />
        <p v-if="card.more" class="wp-ai-chipcard__dim" data-test="ai-chip-card-more">+{{ card.more }} more</p>
        <p v-if="homeText" class="wp-ai-chipcard__dim" data-test="ai-chip-card-homes">{{ homeText }}</p>
        <footer v-if="!item.pending" class="wp-ai-chipcard__foot">
          <Button variant="secondary" size="sm" icon="pi-pencil" data-test="ai-chip-card-open" @click="emit('go', item.type, item.id)">Open</Button>
          <CopyButton v-if="reference" :text="reference" label="Copy reference" show-label size="sm" data-test="ai-chip-card-copy" />
        </footer>
      </template>
      <p v-else class="wp-ai-chipcard__note" data-test="ai-chip-card-gone">{{ loaded ? `${item.name} isn't in your library any more.` : "Loading…" }}</p>
    </div>
  </Popover>
</template>

<style scoped>
.wp-ai-chipcard__in { width: min(340px, calc(100vw - 48px)); padding: 4px; display: flex; flex-direction: column; gap: 8px; font-size: 12.5px; line-height: 1.45; }
.wp-ai-chipcard__in p, .wp-ai-chipcard__in ul { margin: 0; }
.wp-ai-chipcard__in > .wp-ai-chipcard__facts { margin-top: -6px; font-size: 11.5px; color: var(--wp-text-muted); }
.wp-ai-chipcard__head { display: flex; align-items: center; gap: 6px; font-size: 13.5px; overflow-wrap: anywhere; }
.wp-ai-chipcard__head i { font-size: 12px; color: var(--wp-accent-text); }
.wp-ai-chipcard__nsfw { margin-left: auto; font-size: 10.5px; font-weight: 600; color: var(--wp-danger); }
.wp-ai-chipcard__note, .wp-ai-chipcard__dim { color: var(--wp-text-muted); }
.wp-ai-chipcard__dim { font-size: 11.5px; }
.wp-ai-chipcard__about { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; line-clamp: 4; overflow: hidden; }
.wp-ai-chipcard__chips { display: flex; flex-wrap: wrap; gap: 4px; }
.wp-ai-chipcard__rows { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.wp-ai-chipcard__child { display: flex; gap: 6px; align-items: baseline; overflow-wrap: anywhere; }
.wp-ai-chipcard__child i, .wp-ai-chipcard__pick i { font-size: 11px; color: var(--wp-text-muted); }
.wp-ai-chipcard__pick { justify-content: flex-start; }
.wp-ai-chipcard__pick span { margin-left: 6px; }
.wp-ai-chipcard__several { display: flex; flex-direction: column; gap: 2px; }
.wp-ai-chipcard__foot { display: flex; align-items: center; gap: 8px; }
</style>

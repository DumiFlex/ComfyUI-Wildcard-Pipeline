<script setup lang="ts">
/**
 * The mascots you added yourself, and a place to drop a new one. The player
 * reads the file and says what is wrong with it; it only knows pictures and
 * lists of steps, so nothing from a file ever runs. ComfyUI keeps the files.
 */
import { computed, nextTick, onBeforeUnmount, ref, shallowRef } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import DropZone from "@/kit/DropZone.vue";
import { MASCOT_GUIDE } from "../../config/links";
import type { FoundMascot, Pack } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import { downloadBlob } from "../../utils/settings-transfer";
import SettingRow from "../settings/SettingRow.vue";
import MascotPicture from "./MascotPicture.vue";
import MascotProblems from "./MascotProblems.vue";
import MascotStage from "./MascotStage.vue";

const ACCEPT = ".mascot,.zip,.json,.png,.webp";
const SHOW = [
  { id: "idle", label: "Standing" }, { id: "walk", label: "Walking" },
  { id: "writing", label: "Working" }, { id: "waiting", label: "Needs you" },
  { id: "done", label: "Finished" }, { id: "failed", label: "Went wrong" },
  { id: "asleep", label: "Sleeping" }, { id: "party", label: "Dancing" },
];
const FROM: Partial<Record<FoundMascot["from"], string>> = { codex: "From a Codex pet.", aseprite: "From Aseprite." };
/** What a file can bring besides animations, by its name in there. */
const EXTRAS = {
  outfits: "outfits", things: "things", foods: "snacks", secrets: "secrets", together: "scenes with the others", tricks: "special moves",
};

const { store, coloured } = useMascots();
const shelf = computed(() => store.value.shelf);
const mine = computed(() => store.value.packs.filter((p) => p.custom));

const found = shallowRef<FoundMascot | null>(null);
const doing = ref("idle");
const busy = ref(false);
const why = ref("");
const leaving = shallowRef<Pack | null>(null);
const box = ref<HTMLElement | null>(null);
let gone = false;
onBeforeUnmount(() => { gone = true; });

const errors = computed(() => found.value?.problems.filter((p) => p.level === "error") ?? []);
const tips = computed(() => found.value?.problems.filter((p) => p.level !== "error") ?? []);
const drawn = computed(() => {
  const n = found.value?.pack?.drawn?.length ?? 0;
  return n === 1 ? "Drawn: 1 animation. The rest is played with it." : `Drawn: ${n} animations. The rest is played with those.`;
});
const extras = computed(() => Object.entries(EXTRAS).filter(([key]) => {
  const list = found.value?.mascot?.[key];
  return Array.isArray(list) && list.length;
}).map(([, label]) => label).join(", "));

/** One thing at a time, with what went wrong under the drop zone. */
async function work(what: string, fn: () => Promise<void>): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  why.value = "";
  try {
    await fn();
  } catch (e) {
    why.value = `${what}: ${e instanceof Error ? e.message : String(e)}`;
  }
  busy.value = false;
}

function look(files: File[]): void {
  void work("It couldn't be read", async () => {
    const seen = await shelf.value?.look(files) ?? null;
    if (gone) return;
    doing.value = "idle";
    found.value = seen;
    await nextTick();
    box.value?.focus();
  });
}
function refuse(list: { file: File; reason: string }[]): void {
  if (!found.value && !busy.value) why.value = `${list[0].file.name} is no file for a mascot.`;
}
function moveIn(): void {
  const { value } = found;
  if (!value?.pack) return;
  const { id } = value.pack;
  void work("It couldn't be kept", async () => {
    await shelf.value?.keep(value);
    found.value = null;
    store.value.hello(id);
    if (!mascotsOn.value) setMascotsOn(true);
  });
}
function save(pack: Pack): void {
  const bytes = shelf.value?.bytes(pack.id);
  if (bytes) downloadBlob(`${pack.id}.mascot`, new Blob([bytes.slice()], { type: "application/zip" }));
}
function remove(): void {
  const id = leaving.value?.id;
  leaving.value = null;
  if (id) void work("It couldn't be removed", async () => { await shelf.value?.remove(id); });
}
function drop(file: string): void {
  void work("It couldn't be removed", async () => { await shelf.value?.drop(file); });
}
</script>

<template>
  <SettingRow label="Add a mascot" hint="One that somebody made, or your own: a picture with a few animations and a list of what it can do. No programming." setting-key="mascots-own" stacked>
    <div class="wp-mascot-own">
      <a class="wp-mascot-own__guide" :href="MASCOT_GUIDE" target="_blank" rel="noopener">How to make one</a>

      <div v-for="pack in mine" :key="pack.id" class="wp-mascot-own__one" :data-test="`mascot-own-${pack.id}`">
        <span class="wp-mascot-own__pic"><MascotPicture :pack="pack" :wear="store.wears(pack)" :colour="coloured(pack)" :size="44" /></span>
        <span class="wp-mascot-own__name">{{ store.nameOf(pack.id) }}<small v-if="pack.by">by {{ pack.by }}</small></span>
        <Button size="sm" icon="pi-download" :aria-label="`Save ${store.nameOf(pack.id)} as a file`" :data-test="`mascot-own-save-${pack.id}`" @click="save(pack)">Save as file</Button>
        <Button size="sm" icon="pi-trash" :disabled="busy" :aria-label="`Remove ${store.nameOf(pack.id)}`" :data-test="`mascot-own-remove-${pack.id}`" @click="leaving = pack">Remove</Button>
      </div>
      <p v-if="mine.length && shelf?.ready && !shelf.shared" class="wp-mascot-own__line">
        ComfyUI didn't take the files, so only this browser has them. Save them as files to keep them safe.
      </p>
      <Banner v-for="b in shelf?.broken" :key="b.file" tone="warn">
        <strong>{{ b.file }} is kept, but can't be used:</strong>
        <MascotProblems :list="b.problems" />
        <Button size="sm" :disabled="busy" class="wp-mascot-own__out" @click="drop(b.file)">Remove</Button>
      </Banner>

      <div v-if="found" ref="box" class="wp-mascot-own__found" role="group" tabindex="-1" :aria-label="found.pack?.name ?? 'This one can\'t move in yet'" data-test="mascot-found">
        <template v-if="found.pack">
          <MascotStage :pack="found.pack" :wear="found.pack.wear[0]?.id ?? 'plain'" :colour="found.pack.colours[0]?.id ?? ''" :name="found.pack.name" :doing="doing">
            <strong class="wp-mascot-stage__name">{{ found.pack.name }}</strong>
            <span v-if="found.pack.by">by {{ found.pack.by }}</span>
          </MascotStage>
          <div class="wp-mascot-own__body">
            <p v-if="found.pack.about">{{ found.pack.about }}</p>
            <p class="wp-mascot-own__line">{{ FROM[found.from] }} {{ drawn }} <template v-if="extras">Brings {{ extras }}.</template></p>
            <div class="wp-mascot-own__row" role="group" aria-label="Show">
              <Button v-for="s in SHOW" :key="s.id" size="sm" :pressed="doing === s.id" :data-test="`mascot-show-${s.id}`" @click="doing = s.id">{{ s.label }}</Button>
            </div>
            <Banner v-if="tips.length" tone="info">
              It works. Something could be better:
              <MascotProblems :list="tips" />
            </Banner>
            <p v-if="found.old" class="wp-mascot-own__line">{{ store.nameOf(found.pack.id) }} is here already. The new one keeps its level, snacks and secrets.</p>
            <div class="wp-mascot-own__row">
              <Button variant="primary" :disabled="busy" data-test="mascot-move-in" @click="moveIn">{{ found.old ? `Replace ${store.nameOf(found.pack.id)}` : `Let ${found.pack.name} move in` }}</Button>
              <Button variant="ghost" data-test="mascot-not-now" @click="found = null">Not now</Button>
            </div>
          </div>
        </template>
        <Banner v-else tone="danger">
          <strong>This one can't move in yet.</strong> Fix this in the file, then drop it here again:
          <MascotProblems :list="errors" />
        </Banner>
      </div>
      <DropZone
        v-if="!found?.pack"
        multiple
        :accept="ACCEPT"
        :disabled="busy || !shelf"
        :label="busy ? 'Looking at it…' : 'Drop its file here'"
        hint="a .mascot, a Codex pet, or a sheet from Aseprite with its JSON"
        data-test="mascot-drop"
        @files="look"
        @reject="refuse"
      />
      <Banner v-if="why" tone="danger" role="alert" data-test="mascot-own-why">{{ why }}</Banner>
    </div>
    <ConfirmModal
      :open="!!leaving"
      :title="`Remove ${leaving ? store.nameOf(leaving.id) : ''}?`"
      body="Its level and secrets are kept in case it comes back. The file is not, so save it first if you may want it again."
      confirm-label="Remove"
      tone="danger"
      @confirm="remove"
      @cancel="leaving = null"
    />
  </SettingRow>
</template>

<style scoped>
.wp-mascot-own { display: grid; gap: var(--wp-space-4); width: 100%; min-width: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); }
.wp-mascot-own p { margin: 0; }
.wp-mascot-own__guide { justify-self: start; color: var(--wp-accent-text, var(--wp-accent-500)); }
.wp-mascot-own__line { color: var(--wp-text-muted); }
.wp-mascot-own__one { display: flex; align-items: center; flex-wrap: wrap; gap: var(--wp-space-3); padding: var(--wp-space-3) var(--wp-space-4); border: 1px solid var(--wp-border); border-radius: var(--wp-radius); }
.wp-mascot-own__pic { display: flex; align-items: flex-end; justify-content: center; width: 48px; height: 48px; }
.wp-mascot-own__name { display: grid; flex: 1 1 96px; min-width: 0; overflow-wrap: anywhere; font-weight: 600; }
.wp-mascot-own__name small { font-weight: 400; color: var(--wp-text-muted); }
.wp-mascot-own__out { margin-top: var(--wp-space-3); }
/* Focus lands on it so a screen reader reads it; there is nothing to press on the box itself. */
.wp-mascot-own__found { overflow: hidden; outline: none; border: 1px solid var(--wp-border); border-radius: var(--wp-radius); }
.wp-mascot-own__body { display: grid; gap: var(--wp-space-4); padding: var(--wp-space-5); }
.wp-mascot-own__row { display: flex; flex-wrap: wrap; gap: var(--wp-space-3); }
</style>

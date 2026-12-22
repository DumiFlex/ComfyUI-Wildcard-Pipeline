<script setup lang="ts">
/**
 * AiVersionModal — "Make a version" of a bundle: say how it should differ,
 * look over the plan, then go through every item's texts old and new while
 * they are written. The rules that name an option's text follow by
 * themselves, both versions run on the same seeds, and nothing is saved
 * before Save. Closing the window keeps everything (`useBundleVersion`).
 */
import { computed, nextTick, ref, watch } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import Field from "@/kit/Field.vue";
import Input from "@/kit/Input.vue";
import ListRow from "@/kit/ListRow.vue";
import Modal from "@/kit/Modal.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import Textarea from "@/kit/Textarea.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import { kindIcon } from "../../../components/shared/kind-icons";
import { api } from "../../api/client";
import type { AiCompareResult, AiVersionSaved } from "../../api/types";
import { useBundleVersion, type VersionItem } from "../../composables/useBundleVersion";
import { textareaEl } from "../../utils/kit-field-el";
import AiPromptCompare from "./AiPromptCompare.vue";
import AiSyntax from "./AiSyntax.vue";
import AiWorking from "./AiWorking.vue";

const props = defineProps<{ open: boolean; bundleId: string; bundleName: string }>();
const emit = defineEmits<{ close: []; saved: [result: AiVersionSaved, mode: "copy" | "replace", name: string] }>();

const v = useBundleVersion(() => props.bundleId, () => props.bundleName);
const s = v.state;

const EXAMPLES = ["For Flux: plain phrases instead of tags", "Make it all winter", "Shorter texts, two or three words each"];
const MODES = [{ value: "copy" as const, label: "Save a copy" }, { value: "replace" as const, label: "Change this bundle" }];
const KIND_COLOR: Record<string, string> = {
  wildcard: "var(--wp-kind-wildcard)", fixed_values: "var(--wp-kind-fixed)", combine: "var(--wp-kind-combine)",
  derivation: "var(--wp-kind-derivation)", constraint: "var(--wp-kind-constraint)", template: "var(--wp-accent-500)",
};

const box = ref<InstanceType<typeof Textarea> | null>(null);
watch(() => props.open, async (on) => {
  if (!on || s.value.phase !== "ask") return;
  await nextTick();
  textareaEl(box.value)?.focus();
}, { immediate: true });

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? "" : "s"}`;

/* ── The plan ── */

const ticked = computed(() => s.value.items.filter((i) => i.change));
const toWrite = computed(() => s.value.items.filter((i) => i.status === "waiting" || i.status === "failed"));
const written = computed(() => s.value.items.some((i) => i.rows.length));

function itemNote(i: VersionItem): string {
  const bits = [i.vars.slice(0, 3).map((x) => `$${x}`).join(", "), plural(i.texts, "text")];
  if (i.section) bits.push(`in ${i.section}`);
  if (i.nested) bits.push("reached by a ref");
  if (i.kind === "template") bits.push("prints this bundle");
  return bits.filter(Boolean).join(" · ");
}

/* ── Going through it ── */

/** The page after the items: the rules, the test and one prompt. */
const RESULT = "result";
const selected = ref("");
const shownItems = computed(() => s.value.items.filter((i) => i.status !== "off"));
const current = computed<VersionItem | undefined>(() => shownItems.value.find((i) => i.key === selected.value)
  ?? (selected.value === RESULT ? undefined : shownItems.value[0]));
const again = ref("");
watch(() => [current.value?.key, props.bundleId], () => { again.value = ""; });

const changedRows = (i: VersionItem): number => i.rows.filter((r) => r.after !== r.before && !i.off.includes(r.slot)).length;
const isTicked = (i: VersionItem, slot: string): boolean => !i.off.includes(slot);

function rowNote(i: VersionItem): string {
  if (i.status === "waiting") return "Not written yet";
  if (i.status === "writing") return i.calls > 1 ? `Writing, part ${i.written + 1} of ${i.calls}` : "Writing";
  if (i.status === "failed") return "Couldn't be written";
  const n = changedRows(i);
  const moved = s.value.check?.rules.changes.filter((c) => c.key === i.key).length ?? 0;
  return [n ? `${n} of ${plural(i.texts, "text")} changed` : "Stays as it is",
    moved ? plural(moved, "test") + " moved" : ""].filter(Boolean).join(", ");
}
const STATE = {
  off: { icon: "pi-minus", tone: "off", label: "Left as it is" },
  waiting: { icon: "pi-circle", tone: "off", label: "Not written yet" },
  writing: { icon: "pi-spin pi-spinner", tone: "wait", label: "Writing" },
  done: { icon: "pi-check-circle", tone: "ok", label: "Written" },
  failed: { icon: "pi-times-circle", tone: "bad", label: "Failed" },
};

const progress = computed(() => {
  const all = shownItems.value.reduce((n, i) => n + i.calls, 0);
  const done = shownItems.value.reduce((n, i) => n + (i.status === "done" ? i.calls : i.status === "writing" ? i.written : 0), 0);
  return all ? Math.round((done / all) * 100) : 0;
});

const check = computed(() => s.value.check);
const warnings = computed(() => (check.value ? [
  ...check.value.rules.warnings.map((w) => `${w.name}: ${w.text}`),
  ...check.value.test.problems.map((p) => (p.name ? `${p.name}: ${p.text}` : p.text)),
  ...check.value.refused,
] : []));
const resultState = computed(() => {
  if (s.value.checking || s.value.busy === "write") return { ...STATE.writing, label: "Checking" };
  if (s.value.checkError) return STATE.failed;
  if (!check.value) return STATE.waiting;
  return warnings.value.length ? { icon: "pi-exclamation-triangle", tone: "warn", label: "Worth a look" } : { ...STATE.done, label: "Checked" };
});
const resultNote = computed(() => {
  if (s.value.busy === "write") return "Runs once everything is written";
  if (s.value.checking) return "Running both versions";
  if (!check.value) return s.value.checkError ? "Couldn't be checked" : "Nothing changes yet";
  const moved = check.value.rules.changes.length;
  return `${moved ? plural(moved, "rule") + " moved along" : "No rule had to move"}${warnings.value.length ? `, ${plural(warnings.value.length, "note")}` : ""}`;
});

const runner = (seed: number): Promise<AiCompareResult> => api.ai.versionPrompt({ id: props.bundleId, texts: v.texts.value, seed });
const compareKey = computed(() => JSON.stringify(v.texts.value));

/** What Save does, in a line. */
const saveNote = computed(() => {
  const c = check.value;
  if (!c || !v.changed.value) return "";
  if (s.value.mode === "copy") {
    return `${plural(c.copies, "new item")}${c.shared ? `; ${c.shared} unchanged ${c.shared === 1 ? "one stays" : "ones stay"} shared with the original` : ""}`;
  }
  return c.also_in.length ? `Also changes them in ${c.also_in.slice(0, 3).join(", ")}${c.also_in.length > 3 ? ` and ${c.also_in.length - 3} more` : ""}` : "Replaces the items it changes";
});
const blocked = computed(() => s.value.mode === "replace" && !!check.value?.blocked.length);
const canSave = computed(() => v.changed.value > 0 && !s.value.busy && !s.value.checking && !blocked.value);

async function plan(): Promise<void> {
  if (await v.plan()) selected.value = "";
}
async function write(): Promise<void> {
  selected.value = "";
  await v.write();
}
async function writeAgain(i: VersionItem): Promise<void> {
  const note = again.value.trim();
  again.value = "";
  await v.write(i, note);
}
async function save(): Promise<void> {
  const mode = s.value.mode;
  const name = mode === "copy" ? v.copyName.value : props.bundleName;
  const done = await v.save();
  if (!done) return;
  v.reset();
  emit("saved", done, mode, name);
}

/** The chat asks here: plan the request and leave the rest to the user. */
async function run(text: string): Promise<string> {
  if (s.value.busy) return "couldn't: a version of this bundle is being written already";
  s.value.request = text;
  await plan();
  if (s.value.error) return `couldn't: ${s.value.error}`;
  return `Planned the "${s.value.label}" version of ${props.bundleName}: ${ticked.value.length} of ${plural(s.value.items.length, "item")} would change. The user looks over the plan in the window, writes it and saves it there; nothing is saved yet.`;
}
defineExpose({ run });
</script>

<template>
  <Modal :open="open" :size="s.phase === 'ask' ? 'lg' : 'full'" flush :close-on-backdrop="false" @update:open="(on) => { if (!on) emit('close'); }">
    <template #header="{ titleId }">
      <h3 :id="titleId" class="wp-ai-version__title">Make a version <span>of {{ bundleName }}</span></h3>
    </template>

    <div v-if="s.phase !== 'review'" class="wp-ai-version__page" data-test="ai-version-plan-page">
      <Field label="How should the new version differ?" hint="Only the wording changes. Options, variables, tags, weights and the run order stay as they are, and the rules follow the new wording.">
        <Textarea
          ref="box"
          v-model="s.request"
          :rows="2"
          aria-label="How should the new version differ?"
          placeholder="Make it all winter"
          :disabled="s.busy === 'plan'"
          data-test="ai-version-request"
          @keydown.enter.exact.prevent="plan"
        />
      </Field>
      <div v-if="!s.items.length" class="wp-ai-version__examples">
        <Button v-for="x in EXAMPLES" :key="x" variant="secondary" size="sm" :disabled="!!s.busy" data-test="ai-version-example" @click="s.request = x">{{ x }}</Button>
      </div>
      <Banner v-if="s.error" tone="danger" size="sm" data-test="ai-version-error">{{ s.error }}</Banner>
      <AiWorking v-if="s.busy === 'plan'" status="Planning the version" />

      <template v-else-if="s.items.length">
        <Banner v-for="n in s.notes" :key="n" tone="info" size="sm">{{ n }}</Banner>
        <Banner v-if="s.request.trim() !== s.planned" tone="info" size="sm">This plan is for "{{ s.planned }}". Plan again to use the new request.</Banner>
        <div class="wp-ai-version__set">
          <Field label="Name of the version"><Input v-model="s.label" aria-label="Name of the version" data-test="ai-version-label" /></Field>
          <Field label="Guide every item is written to"><Textarea v-model="s.guide" :rows="3" auto-resize aria-label="Guide every item is written to" data-test="ai-version-guide" /></Field>
        </div>
        <div class="wp-ai-version__items" data-test="ai-version-items">
          <h4>What changes</h4>
          <div v-for="i in s.items" :key="i.key" class="wp-ai-version__item" :data-off="!i.change || undefined" data-test="ai-version-item">
            <Checkbox :model-value="i.change" :aria-label="`Change ${i.name}`" @update:model-value="(on) => v.setChange(i, on)" />
            <i :class="kindIcon(i.kind)" :style="{ color: KIND_COLOR[i.kind] }" aria-hidden="true" />
            <div class="wp-ai-version__name"><strong>{{ i.name }}</strong><span>{{ itemNote(i) }}</span></div>
            <Input v-model="i.how" size="sm" :disabled="!i.change" :placeholder="i.change ? 'Follows the guide' : 'Stays as it is'" :aria-label="`What changes in ${i.name}`" />
          </div>
          <p v-if="s.rules.length" class="wp-ai-version__rules">{{ s.rules.join(", ") }}: {{ s.rules.length === 1 ? "this rule follows" : "these rules follow" }} the new wording without the AI.</p>
        </div>
      </template>
    </div>

    <div v-else class="wp-ai-version" data-test="ai-version-review">
      <div class="wp-ai-version__list" role="group" aria-label="Items">
        <ListRow
          v-for="i in shownItems"
          :key="i.key"
          class="wp-ai-version__row"
          :selected="i.key === current?.key"
          :description="rowNote(i)"
          data-test="ai-version-row"
          @click="selected = i.key"
        >
          <template #start><i :class="kindIcon(i.kind)" :style="{ color: KIND_COLOR[i.kind] }" aria-hidden="true" /></template>
          {{ i.name }}
          <template #end><i :class="['pi', STATE[i.status].icon, 'wp-ai-version__state']" :data-tone="STATE[i.status].tone" role="img" :aria-label="STATE[i.status].label" /></template>
        </ListRow>
        <ListRow class="wp-ai-version__row wp-ai-version__row--result" :selected="!current" :description="resultNote" data-test="ai-version-result-row" @click="selected = RESULT">
          <template #start><i class="pi pi-verified" aria-hidden="true" /></template>
          Rules and test
          <template #end><i :class="['pi', resultState.icon, 'wp-ai-version__state']" :data-tone="resultState.tone" role="img" :aria-label="resultState.label" /></template>
        </ListRow>
      </div>

      <div v-if="current" class="wp-ai-version__detail" data-test="ai-version-detail">
        <div class="wp-ai-version__head">
          <h4>{{ current.name }}</h4>
          <span>{{ current.how }}</span>
        </div>
        <Banner v-if="current.error" tone="danger" size="sm">{{ current.error }}</Banner>
        <Banner v-if="current.kept.length" tone="warn" size="sm" data-test="ai-version-kept">
          {{ plural(current.kept.length, "text") }} {{ current.kept.length === 1 ? "keeps its" : "keep their" }} old wording:
          <ul><li v-for="k in current.kept" :key="k.before"><AiSyntax :text="k.before" />: {{ k.why }}</li></ul>
        </Banner>
        <ul v-if="current.rows.length" class="wp-ai-version__texts">
          <li v-for="r in current.rows" :key="r.slot" :data-off="!isTicked(current, r.slot) || undefined" :data-same="r.after === r.before || undefined" data-test="ai-version-text">
            <Checkbox
              v-if="r.after !== r.before"
              :model-value="isTicked(current, r.slot)"
              :aria-label="`Use ${r.after || 'nothing'} instead of ${r.before}`"
              @update:model-value="current && v.toggleRow(current, r.slot)"
            />
            <span v-else class="wp-ai-version__dot" aria-hidden="true">=</span>
            <div class="wp-ai-version__pair">
              <span v-if="r.label !== 'option'" class="wp-ai-version__where">{{ r.label }}</span>
              <span v-if="r.after !== r.before" class="wp-ai-version__old"><AiSyntax :text="r.before" /></span>
              <span class="wp-ai-version__new"><AiSyntax :text="r.after" /><em v-if="!r.after">Nothing</em></span>
            </div>
          </li>
        </ul>
        <p v-else-if="current.status === 'waiting'" class="wp-ai-version__empty">Not written yet.</p>
        <AiWorking v-if="current.status === 'writing'" :status="`Writing ${current.name}`" />
        <form v-else-if="current.rows.length || current.status === 'failed'" class="wp-ai-version__again" @submit.prevent="current && writeAgain(current)">
          <Input v-model="again" size="sm" :disabled="!!s.busy" placeholder="What should be different? (optional)" aria-label="What should be different?" data-test="ai-version-note" />
          <Button type="submit" variant="secondary" size="sm" icon="pi-refresh" :disabled="!!s.busy" data-test="ai-version-again">Write it again</Button>
        </form>
      </div>

      <div v-else class="wp-ai-version__detail" data-test="ai-version-result">
        <Banner v-if="s.checkError" tone="danger" size="sm">Couldn't check it: {{ s.checkError }}</Banner>
        <p v-else-if="!check" class="wp-ai-version__empty">{{ resultNote }}.</p>
        <template v-else>
          <Banner v-if="!check.test.runs" tone="info" size="sm" data-test="ai-version-test">
            Every seed rolled a reference anew, so the two versions can't be compared pick by pick. Compare some prompts below.
          </Banner>
          <Banner v-else-if="!check.test.problems.length" tone="success" size="sm" data-test="ai-version-test">
            Same behaviour on {{ check.test.runs }} of {{ check.test.runs }} seeds: the same options picked, the same rules fired. Only the wording differs.
          </Banner>
          <Banner v-else tone="warn" size="sm" data-test="ai-version-test">
            It did the same as the original on {{ check.test.same }} of {{ check.test.runs }} seeds.
          </Banner>
          <p v-if="check.test.anew && check.test.runs" class="wp-ai-version__empty" data-test="ai-version-anew">
            {{ plural(check.test.anew, "other seed") }} left out: a reference (<code>@</code>) rolls anew when the words beside it change, with the same odds.
          </p>
          <Banner v-for="w in warnings" :key="w" tone="warn" size="sm" data-test="ai-version-warning">{{ w }}</Banner>
          <Banner v-if="s.mode === 'replace' && check.outside.length" tone="warn" size="sm">
            {{ check.outside.join(", ") }}: outside this bundle, and still {{ check.outside.length === 1 ? "names" : "name" }} an old option.
          </Banner>
          <section v-if="check.rules.changes.length" class="wp-ai-version__moved">
            <h4>Rules that moved along</h4>
            <ul class="wp-ai-version__texts">
              <li v-for="(c, n) in check.rules.changes" :key="n" data-test="ai-version-moved">
                <i :class="kindIcon(c.kind)" :style="{ color: KIND_COLOR[c.kind] }" aria-hidden="true" />
                <div class="wp-ai-version__pair">
                  <span class="wp-ai-version__where">{{ c.name }}, {{ c.where }}</span>
                  <span class="wp-ai-version__old">{{ c.before }}</span>
                  <span class="wp-ai-version__new">{{ c.after }}</span>
                </div>
              </li>
            </ul>
          </section>
          <AiPromptCompare :changes="[]" :focus="compareKey" what="the new version" :runner="runner" />
        </template>
      </div>
    </div>

    <template #footer>
      <div class="wp-ai-version__foot">
        <template v-if="s.phase !== 'review'">
          <Button v-if="written" variant="ghost" data-test="ai-version-back-review" @click="s.phase = 'review'">Back to the texts</Button>
          <span class="wp-ai-version__space" />
          <Button v-if="s.busy === 'plan'" variant="secondary" icon="pi-stop" @click="v.stop()">Stop</Button>
          <Button v-else :variant="s.items.length ? 'secondary' : 'primary'" icon="pi-microchip-ai" :disabled="!s.request.trim()" data-test="ai-version-plan" @click="plan">{{ s.items.length ? "Plan again" : "Plan it" }}</Button>
          <Button v-if="s.items.length" variant="primary" icon="pi-pencil" :disabled="!!s.busy || !ticked.length" data-test="ai-version-write" @click="write">{{ toWrite.length ? `Write ${plural(toWrite.length, "item")}` : "Look at the texts" }}</Button>
        </template>
        <template v-else-if="s.busy === 'write'">
          <ProgressBar class="wp-ai-version__bar" :value="progress" :aria-label="`Writing the ${s.label} version`" />
          <span class="wp-ai-version__space" />
          <Button variant="secondary" icon="pi-stop" data-test="ai-version-stop" @click="v.stop()">Stop</Button>
        </template>
        <template v-else>
          <Button variant="ghost" icon="pi-arrow-left" data-test="ai-version-back" @click="s.phase = 'plan'">Plan</Button>
          <Button v-if="toWrite.length" variant="secondary" data-test="ai-version-rest" @click="v.write()">Write the other {{ toWrite.length }}</Button>
          <span class="wp-ai-version__space" />
          <Banner v-if="s.error" tone="danger" size="sm" data-test="ai-version-error">{{ s.error }}</Banner>
          <Banner v-else-if="blocked" tone="warn" size="sm">The library has newer versions of {{ check?.blocked.join(", ") }}. Save a copy instead.</Banner>
          <span v-else class="wp-ai-version__note" data-test="ai-version-save-note">{{ saveNote }}</span>
          <WpSegmented v-model="s.mode" size="sm" :options="MODES" aria-label="How to save it" test-prefix="ai-version-mode" />
          <Input v-if="s.mode === 'copy'" class="wp-ai-version__copy" size="sm" :model-value="s.name || v.copyName.value" aria-label="Name of the copy" data-test="ai-version-name" @update:model-value="(x) => { s.name = x; }" />
          <Button variant="primary" icon="pi-check" :loading="s.busy === 'save'" :disabled="!canSave" data-test="ai-version-save" @click="save">Save</Button>
        </template>
      </div>
    </template>
  </Modal>
</template>

<style scoped>
.wp-ai-version__title { margin: 0; font-size: var(--wp-text-md); font-weight: 600; }
.wp-ai-version__title span { font-weight: 400; color: var(--wp-text-muted); }
.wp-ai-version__page { height: 100%; overflow-y: auto; padding: 18px 22px; display: flex; flex-direction: column; gap: 14px; }
.wp-ai-version__examples { display: flex; flex-wrap: wrap; gap: 8px; }
.wp-ai-version__set { display: grid; grid-template-columns: minmax(160px, 220px) minmax(0, 1fr); gap: 14px; }
.wp-ai-version h4, .wp-ai-version__items h4 { margin: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.wp-ai-version__items { display: flex; flex-direction: column; gap: 4px; }
.wp-ai-version__items h4 { margin-bottom: 4px; }
.wp-ai-version__item {
  display: grid; grid-template-columns: auto 18px minmax(0, 1fr) minmax(0, 1.3fr); align-items: center; gap: 10px;
  padding: 7px 10px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px));
}
.wp-ai-version__item[data-off] { background: transparent; border-style: dashed; }
.wp-ai-version__item[data-off] .wp-ai-version__name { opacity: 0.6; }
.wp-ai-version__name { display: flex; flex-direction: column; min-width: 0; }
.wp-ai-version__name strong { font-size: 13.5px; font-weight: 600; overflow-wrap: anywhere; }
.wp-ai-version__name span, .wp-ai-version__rules, .wp-ai-version__note, .wp-ai-version__empty { font-size: 12.5px; color: var(--wp-text-muted); }
.wp-ai-version__rules, .wp-ai-version__empty { margin: 6px 0 0; }

.wp-ai-version { display: grid; grid-template-columns: minmax(200px, 290px) minmax(0, 1fr); height: 100%; min-height: 0; }
.wp-ai-version__list { overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; border-right: 1px solid var(--wp-border); }
.wp-ai-version__row { flex: none; }
.wp-ai-version__row--result { margin-top: 8px; }
.wp-ai-version__state { font-size: 14px; color: var(--wp-text-dim); }
.wp-ai-version__state[data-tone="ok"] { color: var(--wp-success); }
.wp-ai-version__state[data-tone="bad"] { color: var(--wp-danger); }
.wp-ai-version__state[data-tone="warn"] { color: var(--wp-warn); }
.wp-ai-version__state[data-tone="wait"] { color: var(--wp-accent-500); }
.wp-ai-version__detail { overflow-y: auto; padding: 14px 18px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.wp-ai-version__head { display: flex; align-items: baseline; gap: 10px; }
.wp-ai-version__head span { font-size: 12.5px; color: var(--wp-text-muted); }
.wp-ai-version__detail ul { margin: 0; padding: 0; list-style: none; }
.wp-ai-version__texts { display: flex; flex-direction: column; }
.wp-ai-version__texts li { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 10px; align-items: start; padding: 8px 2px; border-bottom: 1px solid var(--wp-border); }
.wp-ai-version__texts li:last-child { border-bottom: 0; }
.wp-ai-version__pair { display: flex; flex-direction: column; gap: 2px; font-size: 13.5px; line-height: 1.5; overflow-wrap: anywhere; }
.wp-ai-version__where { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-version__old { color: var(--wp-text-muted); text-decoration: line-through; text-decoration-color: color-mix(in oklab, var(--wp-danger) 70%, transparent); }
.wp-ai-version__texts li[data-off] .wp-ai-version__old { color: var(--wp-text); text-decoration: none; }
.wp-ai-version__texts li[data-off] .wp-ai-version__new { color: var(--wp-text-dim); text-decoration: line-through; }
.wp-ai-version__texts li[data-same] .wp-ai-version__new, .wp-ai-version__dot { color: var(--wp-text-muted); }
.wp-ai-version__dot { text-align: center; }
.wp-ai-version__moved { display: flex; flex-direction: column; gap: 4px; }
.wp-ai-version__again { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
.wp-ai-version__foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; width: 100%; }
.wp-ai-version__foot :deep(.wp-segmented) { align-self: center; }
.wp-ai-version__space { flex: 1; }
.wp-ai-version__bar { flex: 0 1 320px; }
.wp-ai-version__copy { flex: 0 1 240px; }
@media (max-width: 760px) {
  .wp-ai-version { grid-template: minmax(80px, 30%) minmax(0, 1fr) / minmax(0, 1fr); }
  .wp-ai-version__list { border-right: 0; border-bottom: 1px solid var(--wp-border); }
  .wp-ai-version__set { grid-template-columns: minmax(0, 1fr); }
  .wp-ai-version__item { grid-template-columns: auto 18px minmax(0, 1fr); }
  .wp-ai-version__item > :last-child { grid-column: 3; }
}
</style>

<script setup lang="ts">
/**
 * SavedRequests — the window behind the `/` menu: the saved requests, and a
 * form to add or change one. Opened from the menu, or from a message's Save
 * button with that message as the text.
 */
import { computed, onMounted, ref } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Field from "@/kit/Field.vue";
import Input from "@/kit/Input.vue";
import ListRow from "@/kit/ListRow.vue";
import Modal from "@/kit/Modal.vue";
import Textarea from "@/kit/Textarea.vue";
import type { AiSavedRequest } from "../../api/types";
import { useSavedRequests } from "../../composables/useSavedRequests";
import { plainMentions } from "../../utils/chat-completions";

const props = defineProps<{ text?: string | undefined }>();
const emit = defineEmits<{ close: [] }>();
const saved = useSavedRequests();

const id = ref<string | undefined>();
const name = ref("");
const text = ref(plainMentions(props.text ?? ""));
const error = ref("");
const busy = ref(false);
/** The form shows for a message to save, a picked request or a new one. */
const form = ref(!!props.text);
const ready = computed(() => !!name.value.trim() && !!text.value.trim());

onMounted(async () => {
  await saved.ensure();
  if (!saved.requests.value.length) form.value = true;
});

function open(r?: AiSavedRequest): void {
  id.value = r?.id;
  name.value = r?.name ?? "";
  text.value = r?.text ?? "";
  error.value = "";
  form.value = true;
}

async function act(fn: () => Promise<unknown>): Promise<boolean> {
  busy.value = true;
  error.value = "";
  try {
    await fn();
    return true;
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
    return false;
  } finally {
    busy.value = false;
  }
}

async function save(): Promise<void> {
  if (!ready.value || busy.value) return;
  if (!(await act(() => saved.save({ id: id.value, name: name.value, text: text.value })))) return;
  if (props.text !== undefined && !id.value) emit("close");
  else form.value = false;
}

async function remove(): Promise<void> {
  const gone = id.value;
  if (gone && await act(() => saved.remove(gone))) {
    open();
    form.value = saved.requests.value.length === 0;
  }
}
</script>

<template>
  <Modal :open="true" :title="form && text && !id ? 'Save a request' : 'Saved requests'" @update:open="(v) => { if (!v) emit('close'); }">
    <div class="wp-ai-saved" data-test="ai-saved">
      <template v-if="!form">
        <p>Type <code>/</code> at the start of the chat box, or of any AI panel, to use one.</p>
        <div class="wp-ai-saved__list">
          <ListRow v-for="r in saved.requests.value" :key="r.id" :description="r.text" data-test="ai-saved-row" @click="open(r)">/{{ r.name }}</ListRow>
        </div>
      </template>
      <template v-else>
        <Field label="Name" hint="What you type after the slash. Spaces become dashes.">
          <Input v-model="name" maxlength="40" placeholder="restyle" aria-label="Name" data-test="ai-saved-name" @keydown.enter="save" />
        </Field>
        <Field label="Request" hint="Put what changes in square brackets, like [item]. After you pick the request, Tab goes from one to the next.">
          <Textarea v-model="text" :rows="5" placeholder="Rewrite the options of [item] in the style of [style]" aria-label="Request" data-test="ai-saved-text" />
        </Field>
      </template>
      <Banner v-if="error" tone="danger" size="sm" data-test="ai-saved-error">{{ error }}</Banner>
    </div>
    <template #footer>
      <template v-if="form">
        <Button v-if="id" variant="danger" icon="pi-trash" :disabled="busy" data-test="ai-saved-delete" @click="remove">Delete</Button>
        <Button v-if="saved.requests.value.length" variant="ghost" :disabled="busy" @click="form = false">All requests</Button>
        <Button variant="primary" icon="pi-check" :disabled="!ready" :loading="busy" data-test="ai-saved-save" @click="save">Save</Button>
      </template>
      <Button v-else variant="primary" icon="pi-plus" data-test="ai-saved-new" @click="open()">New request</Button>
    </template>
  </Modal>
</template>

<style scoped>
.wp-ai-saved { display: flex; flex-direction: column; gap: 14px; min-width: min(460px, 80vw); }
.wp-ai-saved p { margin: 0; color: var(--wp-text-muted); }
.wp-ai-saved__list { display: flex; flex-direction: column; gap: 2px; max-height: 50vh; overflow-y: auto; padding: 3px; margin: 0 -3px; }
</style>

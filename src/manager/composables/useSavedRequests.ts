/**
 * The assistant's saved requests: loaded once, shared by the `/` menu of
 * every AI box and the window that edits them (mounted by the app shell
 * while `editing` is set).
 */
import { ref, shallowRef } from "vue";
import { api } from "../api/client";
import type { AiSavedRequest } from "../api/types";

const requests = shallowRef<AiSavedRequest[]>([]);
/** The window: open, with the request to start from (a message to save). */
const editing = ref<{ text?: string } | null>(null);
let asked: Promise<void> | null = null;

function sorted(list: AiSavedRequest[]): AiSavedRequest[] {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

/** Read the list once; a failed read is tried again next time. */
function ensure(): Promise<void> {
  asked ??= api.ai.requests().then((r) => { requests.value = r.requests; }, () => { asked = null; });
  return asked;
}

/** Add or change one. Throws what the server said (a taken name). */
async function save(r: { id?: string | undefined; name: string; text: string }): Promise<AiSavedRequest> {
  const body = { name: r.name, text: r.text };
  const got = r.id ? await api.ai.putRequest(r.id, body) : await api.ai.addRequest(body);
  requests.value = sorted([...requests.value.filter((x) => x.id !== got.id), got]);
  return got;
}

async function remove(id: string): Promise<void> {
  await api.ai.deleteRequest(id);
  requests.value = requests.value.filter((x) => x.id !== id);
}

export function useSavedRequests() {
  return { requests, editing, ensure, save, remove };
}

/** Test seam. */
export function _resetSavedRequestsForTests(list: AiSavedRequest[] = []): void {
  requests.value = list;
  editing.value = null;
  asked = list.length ? Promise.resolve() : null;
}

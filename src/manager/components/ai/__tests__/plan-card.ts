import { flushPromises, type DOMWrapper, type VueWrapper } from "@vue/test-utils";

type Root = VueWrapper | DOMWrapper<Element>;
type Found = ReturnType<VueWrapper["get"]>;

/**
 * The card `pid`, opened: an answer with two or more changes is one plan
 * card whose rows open one card at a time, so a test opens the row first.
 */
export async function card(w: Root, pid: string): Promise<Found> {
  const row = w.find(`[data-test="ai-group-row"][data-pid="${pid}"]`);
  if (row.exists() && !row.find('[data-test="ai-chat-proposal"]').exists()) {
    await row.get('[data-test="ai-group-open"]').trigger("click");
    await flushPromises();
  }
  return w.get(`[data-test="ai-chat-proposal"][data-pid="${pid}"]`);
}

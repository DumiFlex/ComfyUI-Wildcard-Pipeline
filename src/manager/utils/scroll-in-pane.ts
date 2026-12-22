/** Brings `el` to the middle of the pane it scrolls in, and moves nothing
 *  else: `scrollIntoView` also scrolls the manager's own layout, which
 *  pushes the top bar out of the window. */
export function scrollInPane(el: Element | null | undefined): void {
  if (!el) return;
  let pane = el.parentElement;
  while (pane && !(/auto|scroll/.test(getComputedStyle(pane).overflowY) && pane.scrollHeight > pane.clientHeight)) {
    pane = pane.parentElement;
  }
  if (!pane) return;
  const at = el.getBoundingClientRect();
  const box = pane.getBoundingClientRect();
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  pane.scrollTo?.({
    top: pane.scrollTop + at.top - box.top - (pane.clientHeight - at.height) / 2,
    behavior: still ? "auto" : "smooth",
  });
}

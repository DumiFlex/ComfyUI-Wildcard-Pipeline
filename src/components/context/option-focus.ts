import { ref, type InjectionKey } from "vue";

/**
 * Jump to one option of a wildcard row from a constraint-pair popover: each
 * option id in the card is pressable. Inside the wildcard's own editor the
 * option row scrolls into view and flashes; on the canvas the carrier row's
 * editor opens first and does the same.
 *
 * `rowKey` is the carrier row (`_uid ?? id`), absent when the card already
 * sits inside that row's editor.
 */
export type FocusOption = (optionId: string, rowKey?: string) => void;

export const OptionFocusKey: InjectionKey<FocusOption> = Symbol("wp-option-focus");

/** An option an editor about to open should jump to (set by the canvas
 *  handler, taken by the wildcard pool once it mounts). */
export const pendingOptionFocus = ref<string | null>(null);

/** How long an option row stays flashed, in ms. */
export const OPTION_FLASH_MS = 1600;

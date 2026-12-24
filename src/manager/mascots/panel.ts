/**
 * Whether the mascots' side panel is open. Apart from the store so the button
 * in the top bar can open it without loading the player, and also while the
 * mascots are off or nobody has moved in yet.
 */
import { ref } from "vue";

export const mascotPanel = ref(false);

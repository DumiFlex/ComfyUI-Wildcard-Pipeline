/**
 * Message protocol between this extension (host) and the community embed
 * page it frames (`${WPC_API_URL}/embed-frame.html`).
 *
 * Mirror of the community repo's `web/src/frame/protocol.ts`. Additive
 * changes only; bump `FRAME_PROTOCOL` on a remove or rename, in both repos.
 *
 * Every message is `{ wpc: FRAME_PROTOCOL, type, ... }`. Requests carry an
 * `id`; the other side answers `{ type: "reply", id, ok, result | error }`.
 *
 * - Frame → host requests: `install` `{ envelope, opts, collisions }`
 *   (opts = origin + dependencies), `markPublished`
 *   `{ id, kind, slug, version, share? }`. `share` and `origin.share_token` are
 *   the token of a post only people with the link can open. A workflow has
 *   kind "workflow" and an empty id. `openWorkflow` `{ title, workflow, slug }`
 *   opens a shared one in a new canvas tab; replies whether it did.
 * - Host → frame requests: `resolveCollisions` `{ call, rows }` (`call` = the
 *   install request's id); the reply is the decision map, or null to cancel.
 * - Frame → host events: `ready`, `navigate` (target), `close`, `tokens-adopted`,
 *   `ledges` (FrameLedge[], what a mascot can stand on; only while asked for).
 * - Host → frame: `hello` once after each `ready`; events `navigate` (target;
 *   `{ view: "detail", share }` opens a share link),
 *   `theme`, `appearance` (FrameAppearance), `share` (a ShareDraft,
 *   import-export/pack.ts: the item to share with everything it needs),
 *   `ledges` (boolean: mascots are on, keep sending yours). Older
 *   versions sent `publish` with the item in a hash string.
 */
export const FRAME_PROTOCOL = 1;

export type FrameTheme = "dark" | "light" | "auto";

/** The manager's resolved light/dark, look id and live token values
 *  (community/appearance.ts). Frames that predate it read `theme` only. */
export interface FrameAppearance {
  scheme: "dark" | "light";
  look: string;
  tokens: Record<string, string>;
}

/** `[id, x, y, width, height]` in the frame's own pixels. The id stays with its
 *  element, so whoever stands on it stays on it while the list changes. */
export type FrameLedge = [id: number, x: number, y: number, width: number, height: number];

export interface FrameTokenPair {
  access: string;
  refresh: string;
  expiresAt: number;
}

export interface FrameHello {
  wpc: typeof FRAME_PROTOCOL;
  type: "hello";
  abi: number;
  schemaVersion: number;
  theme?: FrameTheme;
  appearance?: FrameAppearance;
  analytics?: boolean;
  /** We open shared workflows on the canvas (`openWorkflow`). */
  opensWorkflows?: boolean;
  legacyTokens?: FrameTokenPair;
}

export interface FrameRequest {
  wpc: typeof FRAME_PROTOCOL;
  type: "request";
  id: string;
  method: string;
  params?: unknown;
}

export interface FrameReply {
  wpc: typeof FRAME_PROTOCOL;
  type: "reply";
  id: string;
  ok: boolean;
  result?: unknown;
  error?: string;
}

export interface FrameEvent {
  wpc: typeof FRAME_PROTOCOL;
  type: "event";
  name: string;
  data?: unknown;
}

export type FrameMessage = FrameHello | FrameRequest | FrameReply | FrameEvent;

export function isFrameMessage(data: unknown): data is FrameMessage {
  if (!data || typeof data !== "object") return false;
  const d = data as { wpc?: unknown; type?: unknown };
  return d.wpc === FRAME_PROTOCOL && typeof d.type === "string";
}

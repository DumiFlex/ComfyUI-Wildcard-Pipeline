/**
 * What the Community tab lets the community embed do in this library:
 * install a pack and link a just-published row back to its post. Served to
 * the framed embed over postMessage by `frameBridge.ts`; never put on
 * `window` (any script in the ComfyUI page could call it there).
 *
 * `abi` is a coarse version on this contract (add = no bump; remove or
 * rename = bump). `schemaVersion` advertises MAX_KNOWN (the highest shape
 * this runtime reads + writes), not the migration-chain head; see
 * `migrations.ts` for the CURRENT vs MAX_KNOWN fork.
 */
import { api as managerApi } from "../api/client";
import { noteShared, openOnCanvas } from "./canvas-workflows";
import { rememberCommunityLink } from "./community-links";
import {
  MAX_KNOWN_SCHEMA_VERSION,
  installEnvelope,
  librarySnapshot,
  type CollisionDecision,
  type InstallCollision,
  type InstallOrigin,
  type InstallResult,
} from "../import-export/install";
import { useBundleStore } from "../stores/bundleStore";
import { useModuleStore } from "../stores/moduleStore";

export interface HostInstallOpts {
  /** Shows the embed's collision modal; null cancels the install. */
  resolveCollisions?: (rows: InstallCollision[]) => Promise<Record<string, CollisionDecision> | null>;
  /** Community post + version stamped on every inserted row. */
  origin?: InstallOrigin;
  /** Opens the post when only people with the link can (community-links.ts). */
  shareToken?: string;
  /** The post's dependency edges, for install-time reference reattachment. */
  dependencies?: Array<{ module_id?: string; slug: string }>;
}

export interface HostRuntime {
  abi: number;
  schemaVersion: number;
  install(envelope: unknown, opts?: HostInstallOpts): Promise<InstallResult>;
  /** Resolves false (never throws) when the row is gone or the API fails:
   *  the post published fine, only the local link is missing. */
  markPublished(
    localId: string,
    kind: "module" | "bundle" | "workflow",
    postSlug: string,
    versionNumber: number,
    shareToken?: string,
  ): Promise<boolean>;
  /** Open a shared workflow in a new workflow tab; nothing is run. */
  openWorkflow(title: string, workflow: Record<string, unknown>, postSlug: string | null): Promise<boolean>;
}

export function createHostRuntime(): HostRuntime {
  return {
    abi: 1,
    schemaVersion: MAX_KNOWN_SCHEMA_VERSION,
    async install(envelope, opts) {
      const result = await installEnvelope(
        { envelope },
        {
          importExport: managerApi.importExport,
          // Fresh per install, so a long-open page sees library changes in between.
          library: librarySnapshot(useModuleStore().catalog, useBundleStore().catalog),
          ...(opts?.resolveCollisions ? { resolveCollisions: opts.resolveCollisions } : {}),
          ...(opts?.origin ? { origin: opts.origin } : {}),
          ...(opts?.dependencies ? { dependencies: opts.dependencies } : {}),
        },
      );
      if (result.ok && opts?.origin && opts.shareToken) {
        await rememberCommunityLink(opts.origin.post_slug, opts.shareToken);
      }
      return result;
    },
    async markPublished(localId, kind, postSlug, versionNumber, shareToken) {
      if (shareToken) await rememberCommunityLink(postSlug, shareToken);
      if (kind === "workflow") return noteShared(postSlug);
      try {
        const origin = { post_slug: postSlug, version_number: versionNumber };
        if (kind === "bundle") await managerApi.bundles.setCommunityOrigin(localId, origin);
        else await managerApi.modules.setCommunityOrigin(localId, origin);
        // Refresh so the row shows its community pill without a reload.
        await useModuleStore().fetchCatalog();
        await useBundleStore().fetchCatalog();
        return true;
      } catch {
        return false;
      }
    },
    openWorkflow: openOnCanvas,
  };
}

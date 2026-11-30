/**
 * Picture-size sets for a WP Slider 2D / 3D pad in the Size style: which
 * ratio lines it draws (`guides`, height over width) and, with "Mark common
 * sizes", which sizes it marks with a bigger dot (kit XYPad `points`: a drag
 * near one lands on it, the readout names it). Frontend only.
 */

export type SizeSetId = "common" | "sdxl" | "sd15" | "flux" | "video";

export interface SizeSet {
  id: SizeSetId;
  label: string;
  hint: string;
  /** [width, height] the set marks; its ratio lines are these sizes' shapes. */
  sizes: readonly (readonly [number, number])[];
  /** Ratio lines beyond the sizes' own (height over width). */
  extra?: readonly number[];
}

export const SIZE_SETS: readonly SizeSet[] = [
  {
    id: "common", label: "Common", hint: "1:1, 4:3, 3:4, 16:9 and 9:16",
    sizes: [[1024, 1024], [1024, 768], [768, 1024]], extra: [9 / 16, 16 / 9],
  },
  {
    id: "sdxl", label: "SDXL", hint: "The SDXL buckets: 1024×1024, 1152×896, 1216×832, 1344×768, 1536×640 and their flips",
    sizes: [[1024, 1024], [1152, 896], [896, 1152], [1216, 832], [832, 1216], [1344, 768], [768, 1344], [1536, 640], [640, 1536]],
  },
  {
    id: "sd15", label: "SD 1.5", hint: "512×512, 768×512, 512×768 and 768×768",
    sizes: [[512, 512], [768, 512], [512, 768], [768, 768]],
  },
  {
    id: "flux", label: "Flux", hint: "1024×1024, 1344×768, 768×1344, 1216×832, 832×1216, 1536×1024 and 1024×1536",
    sizes: [[1024, 1024], [1344, 768], [768, 1344], [1216, 832], [832, 1216], [1536, 1024], [1024, 1536]],
  },
  {
    id: "video", label: "Video", hint: "720p, 1080p, 1440p and 4K, wide and upright",
    sizes: [[1280, 720], [720, 1280], [1920, 1080], [1080, 1920], [2560, 1440], [3840, 2160]],
  },
];

const BY_ID = new Map(SIZE_SETS.map((s) => [s.id, s]));
export const SIZE_SET_IDS: ReadonlySet<string> = new Set(SIZE_SETS.map((s) => s.id));

/** The sets a pad uses: its own pick, else Common. */
export function sizeSetsOf(ids: readonly string[] | undefined): SizeSet[] {
  const out = (ids ?? []).flatMap((id) => BY_ID.get(id as SizeSetId) ?? []);
  return out.length ? out : [BY_ID.get("common") as SizeSet];
}

/** Ratio lines (height over width) for the sets, each shape once. */
export function guidesFor(sets: readonly SizeSet[]): number[] {
  const out: number[] = [];
  const seen = new Set<string>();
  for (const set of sets) {
    for (const r of [...set.sizes.map(([w, h]) => h / w), ...(set.extra ?? [])]) {
      const key = r.toFixed(4);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r);
    }
  }
  return out;
}

/** Short names for well-known sizes; the rest read as their set. */
const NAMES: Record<string, string> = {
  "1280x720": "720p", "1920x1080": "1080p", "2560x1440": "1440p", "3840x2160": "4K",
  "720x1280": "720p", "1080x1920": "1080p",
};

/** The marked sizes for the sets, each once, named by the first set that has it. */
export function pointsFor(sets: readonly SizeSet[]): { x: number; y: number; label: string }[] {
  const out: { x: number; y: number; label: string }[] = [];
  const seen = new Set<string>();
  for (const set of sets) {
    for (const [w, h] of set.sizes) {
      const key = `${w}x${h}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ x: w, y: h, label: NAMES[key] ?? set.label });
    }
  }
  return out;
}

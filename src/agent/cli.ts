/**
 * `node wp_agent/checks.mjs` — reads a CheckInput as JSON on stdin and
 * writes `{"findings": [...]}` on stdout. No network: a walker that would
 * fetch a library preview gets a quiet 404.
 */
import { runChecks, type CheckInput } from "./checks";

globalThis.fetch = (() => Promise.resolve(new Response(null, { status: 404 }))) as typeof fetch;

/** Browser globals a few shared readers touch (settings, preview caches). */
function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => { m.delete(k); },
    setItem: (k, v) => { m.set(k, String(v)); },
  };
}
Object.assign(globalThis, {
  window: globalThis,
  localStorage: memoryStorage(),
  sessionStorage: memoryStorage(),
});

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf-8");
}

async function main(): Promise<void> {
  const input = JSON.parse(await readStdin()) as CheckInput;
  process.stdout.write(JSON.stringify({ findings: runChecks(input) }));
}

main().catch((err: unknown) => {
  process.stderr.write(`${err instanceof Error ? err.stack ?? err.message : String(err)}\n`);
  process.exit(1);
});

/**
 * Keys and passwords left in text people share: only well-known shapes, so a
 * prompt, a hash or a seed is never taken for one.
 *
 * Mirror of the community repo's `api/app/validators/secrets_scan.py` (the
 * server refuses what gets past this); both run `secrets-corpus.json`.
 */
const SECRETS: readonly (readonly [label: string, pattern: RegExp])[] = [
  ["a Google key", /(?<![A-Za-z0-9_-])AIza[A-Za-z0-9_-]{35}/],
  ["an API key", /(?<![A-Za-z0-9_-])sk-(?=[A-Za-z0-9_-]{0,80}[0-9])[A-Za-z0-9_-]{20,}/],
  ["a Comfy key", /(?<![A-Za-z0-9_-])comfyui-[0-9a-f]{40,}/],
  ["a Hugging Face token", /(?<![A-Za-z0-9_-])hf_[A-Za-z0-9]{30,}/],
  ["a Replicate token", /(?<![A-Za-z0-9_-])r8_[A-Za-z0-9]{30,}/],
  ["a Groq key", /(?<![A-Za-z0-9_-])gsk_[A-Za-z0-9]{40,}/],
  ["an xAI key", /(?<![A-Za-z0-9_-])xai-[A-Za-z0-9]{40,}/],
  ["a GitHub token", /(?<![A-Za-z0-9_-])(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/],
  ["an AWS key", /(?<![A-Za-z0-9_-])(?:AKIA|ASIA)[A-Z0-9]{16}(?![A-Za-z0-9])/],
  ["a Slack token", /(?<![A-Za-z0-9_-])xox[abeprs]-[A-Za-z0-9-]{20,}/],
  ["a Discord webhook", /discord(?:app)?\.com\/api\/(?:v[0-9]{1,2}\/)?webhooks\/[0-9]{10,}\/[A-Za-z0-9_-]{20,}/],
  ["a Discord bot token", /(?<![A-Za-z0-9_-])[MNO][A-Za-z0-9_-]{23,25}\.[A-Za-z0-9_-]{6}\.[A-Za-z0-9_-]{27,}/],
  ["a Telegram bot token", /(?<![A-Za-z0-9_-])[0-9]{8,10}:AA[A-Za-z0-9_-]{33}(?![A-Za-z0-9_-])/],
  ["a sign-in token", /(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
  ["a private key", /-----BEGIN [A-Z ]{0,30}PRIVATE KEY-----/],
  ["a password in an address", /(?:https?|ftp|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s\/:@]{1,200}:[^\s\/@]{1,200}@/],
  ["a token in an address", /[?&](?:token|key|api_?key|access_token|auth|signature)=[A-Za-z0-9_%.-]{16,}/],
];

/** What kind of secret `text` holds, in words. Never the secret itself. */
export function secretIn(text: string): string | null {
  return SECRETS.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}

const PRIVATE_KEY_BODY = /-----BEGIN [A-Z ]{0,30}PRIVATE KEY-----[^-]*(?:-----END [A-Z ]{0,30}PRIVATE KEY-----)?/g;

/** `text` with every secret cut out and the rest as it was: a node's value can
 *  be a whole setup in one string. */
export function withoutSecrets(text: string): string {
  let out = text.replace(PRIVATE_KEY_BODY, "");
  for (const [, pattern] of SECRETS) out = out.replace(new RegExp(pattern, "g"), "");
  return out;
}

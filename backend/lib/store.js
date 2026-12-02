import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dataFile = join(here, "..", "data", "progress.json");

const kvUrl = (
  process.env.KV_REST_API_URL ??
  process.env.UPSTASH_REDIS_REST_URL ??
  ""
).replace(/\/+$/, "");
const kvToken =
  process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "";
const onVercel = Boolean(process.env.VERCEL);

/**
 * kv     -> Upstash-compatible REST store (works on Vercel)
 * file   -> backend/data/progress.json (local development)
 * memory -> fallback with no configuration; progress will not survive
 */
export const storageMode =
  kvUrl && kvToken ? "kv" : onVercel ? "memory" : "file";

export { dataFile };

const memory = new Map();

function keyFor(username) {
  return `ilcode:progress:${username}`;
}

function parseStored(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || value.length === 0) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function kvCommand(command) {
  const response = await fetch(kvUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${kvToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    throw new Error(data.error ?? `KV request failed (${response.status})`);
  }
  return data.result;
}

function readFileStore() {
  try {
    const parsed = JSON.parse(readFileSync(dataFile, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeFileStore(store) {
  mkdirSync(dirname(dataFile), { recursive: true });
  const tmp = `${dataFile}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(store, null, 2)}\n`);
  renameSync(tmp, dataFile);
}

export function ensureStore() {
  if (storageMode !== "file") return;
  mkdirSync(dirname(dataFile), { recursive: true });
  if (!existsSync(dataFile)) writeFileSync(dataFile, "{}\n");
}

export async function getSolved(username) {
  if (storageMode === "kv") {
    return parseStored(await kvCommand(["GET", keyFor(username)]));
  }
  if (storageMode === "memory") {
    return memory.get(username) ?? [];
  }
  const store = readFileStore();
  return Array.isArray(store[username]) ? store[username] : [];
}

export async function setSolved(username, ids) {
  if (storageMode === "kv") {
    await kvCommand(["SET", keyFor(username), JSON.stringify(ids)]);
    return;
  }
  if (storageMode === "memory") {
    memory.set(username, ids);
    return;
  }
  const store = readFileStore();
  store[username] = ids;
  writeFileStore(store);
}

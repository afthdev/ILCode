import { createServer } from "node:http";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { users } from "./users.js";

const here = dirname(fileURLToPath(import.meta.url));
const dataFile = join(here, "data", "progress.json");

const port = Number(process.env.PORT ?? 4000);
const secret = process.env.SESSION_SECRET ?? "ilcode-dev-secret";
const allowedOrigins = (
  process.env.FRONTEND_ORIGIN ?? "http://localhost:3000,http://127.0.0.1:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_IDS = 500;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* ------------------------------- storage -------------------------------- */

function ensureStore() {
  mkdirSync(dirname(dataFile), { recursive: true });
  if (!existsSync(dataFile)) writeFileSync(dataFile, "{}\n");
}

function readStore() {
  try {
    const parsed = JSON.parse(readFileSync(dataFile, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store) {
  mkdirSync(dirname(dataFile), { recursive: true });
  const tmp = `${dataFile}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(store, null, 2)}\n`);
  renameSync(tmp, dataFile);
}

function solvedFor(username) {
  const solved = readStore()[username];
  return cleanIds(solved);
}

function cleanIds(value) {
  if (!Array.isArray(value)) return [];
  const unique = new Set();
  for (const id of value) {
    if (typeof id === "string" && ID_PATTERN.test(id)) unique.add(id);
    if (unique.size >= MAX_IDS) break;
  }
  return [...unique];
}

/* -------------------------------- tokens -------------------------------- */

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${signature}`;
}

function verify(token) {
  if (typeof token !== "string") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;

  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const given = Buffer.from(signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || typeof payload.sub !== "string") return null;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function verifyPassword(user, password) {
  const candidate = scryptSync(password, user.salt, 64);
  const expected = Buffer.from(user.hash, "hex");
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

function authenticate(req) {
  const header = req.headers.authorization ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const payload = verify(header.slice(7));
  if (!payload || !users[payload.sub]) return null;
  return payload.sub;
}

/* ------------------------------- transport ------------------------------- */

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Max-Age", "86400");
}

function send(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) {
        reject(new HttpError(413, "Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new HttpError(400, "Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

/* --------------------------------- routes -------------------------------- */

const server = createServer(async (req, res) => {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  try {
    if (req.method === "GET" && pathname === "/") {
      return send(res, 200, {
        name: "ilcode-backend",
        endpoints: ["POST /api/login", "GET /api/progress", "PUT /api/progress"],
      });
    }

    if (req.method === "GET" && pathname === "/api/health") {
      return send(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/login") {
      const body = await readJson(req);
      const username =
        typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
      const password = typeof body.password === "string" ? body.password : "";
      const user = users[username];

      if (!user || !verifyPassword(user, password)) {
        return send(res, 401, { error: "Invalid username or password" });
      }

      const token = sign({ sub: username, exp: Date.now() + TOKEN_LIFETIME_MS });
      return send(res, 200, {
        token,
        user: { username },
        solved: solvedFor(username),
      });
    }

    if (req.method === "GET" && pathname === "/api/progress") {
      const username = authenticate(req);
      if (!username) return send(res, 401, { error: "Not signed in" });
      return send(res, 200, { solved: solvedFor(username) });
    }

    if (req.method === "PUT" && pathname === "/api/progress") {
      const username = authenticate(req);
      if (!username) return send(res, 401, { error: "Not signed in" });

      const body = await readJson(req);
      if (!Array.isArray(body.solved)) {
        return send(res, 400, { error: "Expected solved: string[]" });
      }

      const solved = cleanIds(body.solved);
      const store = readStore();
      store[username] = solved;
      writeStore(store);

      return send(res, 200, { ok: true, count: solved.length });
    }

    return send(res, 404, { error: "Not found" });
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    if (status === 500) console.error(error);
    return send(res, status, {
      error: status === 500 ? "Internal server error" : error.message,
    });
  }
});

ensureStore();

server.listen(port, () => {
  console.log(`ILCode backend listening on http://localhost:${port}`);
  console.log(`Allowed origins: ${allowedOrigins.join(", ")}`);
  console.log(`Users: ${Object.keys(users).join(", ")}`);
  console.log(`Progress file: ${dataFile}`);
  if (!process.env.SESSION_SECRET) {
    console.warn(
      "Using the development SESSION_SECRET. Set SESSION_SECRET before exposing this server.",
    );
  }
});

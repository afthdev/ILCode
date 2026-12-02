import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { users } from "../users.js";

const secret = process.env.SESSION_SECRET ?? "ilcode-dev-secret";
const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const MAX_IDS = 500;

export function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${signature}`;
}

export function verify(token) {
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

export function verifyPassword(user, password) {
  const candidate = scryptSync(password, user.salt, 64);
  const expected = Buffer.from(user.hash, "hex");
  return (
    candidate.length === expected.length && timingSafeEqual(candidate, expected)
  );
}

export function authenticate(req) {
  const header = req.headers.authorization ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const payload = verify(header.slice(7));
  if (!payload || !users[payload.sub]) return null;
  return payload.sub;
}

export function issueToken(username) {
  return sign({ sub: username, exp: Date.now() + TOKEN_LIFETIME_MS });
}

export function cleanIds(value) {
  if (!Array.isArray(value)) return [];
  const unique = new Set();
  for (const id of value) {
    if (typeof id === "string" && ID_PATTERN.test(id)) unique.add(id);
    if (unique.size >= MAX_IDS) break;
  }
  return [...unique];
}

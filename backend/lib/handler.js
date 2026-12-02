import { users } from "../users.js";
import {
  authenticate,
  cleanIds,
  issueToken,
  verifyPassword,
} from "./auth.js";
import { HttpError, applyCors, readJson, send } from "./http.js";
import { getSolved, setSolved, storageMode } from "./store.js";

/**
 * Shared request handler. Used by server.js locally and by the Vercel
 * functions in backend/api/*.js.
 */
export async function handler(req, res) {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      return send(res, 200, { ok: true, storage: storageMode });
    }

    if (req.method === "GET" && pathname === "/") {
      return send(res, 200, {
        name: "ilcode-backend",
        storage: storageMode,
        endpoints: ["POST /api/login", "GET /api/progress", "PUT /api/progress"],
      });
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

      const solved = cleanIds(await getSolved(username));
      return send(res, 200, {
        token: issueToken(username),
        user: { username },
        solved,
        storage: storageMode,
      });
    }

    if (req.method === "GET" && pathname === "/api/progress") {
      const username = authenticate(req);
      if (!username) return send(res, 401, { error: "Not signed in" });

      const solved = cleanIds(await getSolved(username));
      return send(res, 200, { solved, storage: storageMode });
    }

    if (req.method === "PUT" && pathname === "/api/progress") {
      const username = authenticate(req);
      if (!username) return send(res, 401, { error: "Not signed in" });

      if (storageMode === "memory") {
        return send(res, 503, {
          error:
            "Persistent storage is not configured on the backend. Add Upstash Redis (KV_REST_API_URL and KV_REST_API_TOKEN).",
        });
      }

      const body = await readJson(req);
      if (!Array.isArray(body.solved)) {
        return send(res, 400, { error: "Expected solved: string[]" });
      }

      const solved = cleanIds(body.solved);
      await setSolved(username, solved);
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
}

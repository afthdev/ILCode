import { createServer } from "node:http";
import { handler } from "./lib/handler.js";
import { dataFile, ensureStore, storageMode } from "./lib/store.js";

const port = Number(process.env.PORT ?? 4000);

ensureStore();

const server = createServer(handler);

server.listen(port, () => {
  console.log(`ILCode backend listening on http://localhost:${port}`);
  console.log(`Storage: ${storageMode}${storageMode === "file" ? ` (${dataFile})` : ""}`);
  if (storageMode === "memory") {
    console.warn(
      "No KV storage configured — progress will not persist. Set KV_REST_API_URL and KV_REST_API_TOKEN.",
    );
  }
  if (!process.env.SESSION_SECRET) {
    console.warn(
      "Using the development SESSION_SECRET. Set SESSION_SECRET before exposing this server.",
    );
  }
});

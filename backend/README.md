# ILCode backend

Zero-dependency Node HTTP server. Hardcoded users, signed tokens, progress in
a JSON file. No database, no npm packages.

```bash
cp .env.example .env   # add the Upstash KV vars; gitignored
npm start              # node --env-file-if-exists=.env server.js
npm run dev            # watch mode
npm run hash -- "new-password"
```

`/api/health` reports the storage mode: `kv` (Upstash configured), `file`
(local JSON), or `memory` (Vercel without KV — writes are refused). On Vercel
set the same variables in the project settings; the `.env` file is not
deployed.

The frontend expects it on `http://localhost:4000`. See the root README for
accounts, endpoints, environment variables and the security notes.

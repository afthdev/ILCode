# ILCode backend

Zero-dependency Node HTTP server. Hardcoded users, signed tokens, progress in
a JSON file. No database, no npm packages.

```bash
npm start        # node server.js
npm run dev      # node --watch server.js
npm run hash -- "new-password"
```

The frontend expects it on `http://localhost:4000`. See the root README for
accounts, endpoints, environment variables and the security notes.

# ILCode

A hands-on coding school that runs in a browser tab. Three topics —
**JavaScript**, **Python**, and **Git** — with short lessons, a live editor or terminal,
auto-checked exercises, hints and solutions. Progress is local by default and
syncs to a tiny backend when you log in.

## Topics

| Topic | Lessons | Checks | Notes |
| --- | --- | --- | --- |
| JavaScript | 19 + 4 projects | 30 | editor + sandboxed runner |
| Python | 17 + 3 projects | 24 | editor + Pyodide Web Worker |
| Git | 9 | 9 | command line only — not GitHub |

The Git topic is deliberately scoped to the `git` command line. GitHub is a
hosting service built on top of Git; nothing in the topic needs an account or a
website. The scope is called out on the topic page, the drawer and the landing
page.

## Run it

```bash
npm install

# terminal 1 — frontend
npm run dev            # http://localhost:3000

# terminal 2 — backend
cp backend/.env.example backend/.env   # once; add KV vars for sync
npm run backend:dev                   # http://localhost:4000
```

`backend/.env` is gitignored and loaded by the backend scripts. The same
variables must be added in the Vercel project settings — the file itself is
never deployed.

`npm run backend` runs it once without `--watch`. The backend has **zero
dependencies** (Node built-ins only), so there is nothing to `npm install`
inside `backend/`.

## Accounts and progress sync

Two hardcoded accounts, no database:

| Username | Password |
| --- | --- |
| `barr` | `123456` |
| `bea` | `123456` |

Passwords live in `backend/users.js` as scrypt hashes, not plain text. Change
one from the `backend` folder:

```bash
npm run hash -- "new-password"
# paste the printed salt + hash into users.js
```

How it works:

- `POST /api/login` checks the password and returns an HMAC-signed token
  (7 days) plus the user's saved progress.
- `GET /api/progress` / `PUT /api/progress` use `Authorization: Bearer <token>`.
- Progress is stored in `backend/data/progress.json`, keyed by username.
- On login, backend progress is **merged** with what this browser already has
  (union of solved exercise ids) and the union is pushed back. Nothing is lost.
- Solving an exercise while signed in pushes a debounced update (~350ms).
- Local progress is tagged with the account it belongs to
  (`ilcode-progress-owner-v1`). On login, guest (or same-account) progress is
  merged with the server, pushed, then adopted as the account view; progress
  owned by a different account is ignored.
- On logout the current progress is flushed to the account **first**, then the
  local progress and owner tag are cleared. The next account starts clean, and
  the logged-out account keeps everything on the server.
- Resetting progress (drawer) clears the account's list on the next push.
- If the backend is down, lessons and local progress still work. Login shows
  "Cannot reach the backend".

Endpoints:

```
POST /api/login      { username, password } -> { token, user, solved }
GET  /api/progress   Bearer token           -> { solved: string[] }
PUT  /api/progress   Bearer token, { solved: string[] } -> { ok, count }
GET  /api/health
```

### Deploying the backend to Vercel

The backend is structured for Vercel Node functions:

```
backend/
  api/login.js  api/progress.js  api/health.js   # functions
  lib/handler.js                                 # shared router
  server.js                                      # local node server
```

1. Vercel project → Settings → General → **Root Directory**: `backend`.
2. Framework preset **Other**, no build command, no output directory.
3. Environment variables:
   - `SESSION_SECRET` — a long random string.
   - `FRONTEND_ORIGIN` — comma-separated frontend origins (optional;
     `localhost:3000` and `*.vercel.app` are allowed by default).
   - `KV_REST_API_URL` + `KV_REST_API_TOKEN` (or
     `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`).
4. Add storage: Vercel → Storage → **Upstash Redis** → Connect, so the KV
   variables are injected (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, or the
   `UPSTASH_REDIS_REST_*` pair). If you add them by hand, **redeploy** so the
   functions receive them. Without them the function runs in `memory` mode:
   login works, `GET /api/health` reports `"storage":"memory"`, and writes
   return 503 instead of pretending to save.
5. Redeploy, then check `https://<backend>/api/health` for
   `{"ok":true,"storage":"kv"}`.

The frontend points at the hosted backend through `.env.production`
(`NEXT_PUBLIC_API_URL=https://il-code-9cz1.vercel.app`). Local development
keeps using `http://localhost:4000`; see `.env.example`. On Vercel you can set
the same variable in the frontend project's environment settings instead.

Configuration (optional):

| Where | Variable | Default |
| --- | --- | --- |
| backend | `PORT` | `4000` |
| backend | `FRONTEND_ORIGIN` | `http://localhost:3000,http://127.0.0.1:3000` |
| backend | `SESSION_SECRET` | dev fallback (set it) |
| frontend | `NEXT_PUBLIC_API_URL` | `http://localhost:4000` |

Troubleshooting: login works but progress does not stick?

```bash
curl https://<backend>/api/health
# {"ok":true,"storage":"memory"}   <- no persistent store
```

Vercel functions have no writable persistent disk, so `memory` mode refuses
progress writes (503). Attach **Upstash Redis** (Storage → Marketplace) to the
project, redeploy, and the health check must report `"storage":"kv"`. Local
`server.js` uses `file` mode and needs nothing. Existing browser progress is
merged into the account once writes start working.

Demo-only security: tokens sit in `localStorage`, progress is a plain JSON
file, there is no rate limiting and no sign-up. Do not expose this backend as-is
or reuse the demo passwords. Set `SESSION_SECRET` and serve over HTTPS if it
ever leaves localhost.

## Layout

```
backend/
  server.js                         # HTTP server, auth, progress routes
  users.js                          # hardcoded users (scrypt hashes)
  hash-password.js                  # generate a salt + hash
  data/progress.json                # created at runtime, gitignored
src/
  app/
    page.tsx                        # landing page
    topics/[topic]/page.tsx         # topic overview + curriculum
    topics/[topic]/[lesson]/page.tsx
  components/
    Drawer.tsx                      # topic drawer + account block
    LoginDialog.tsx
    SiteHeader.tsx
    Curriculum.tsx                  # per-topic syllabus list
    LessonView.tsx
    ExerciseCard.tsx                # code + command exercise bodies
    CodeEditor.tsx / RunnerOutput.tsx / Playground.tsx
    TopicCards.tsx                  # landing topic cards
  content/
    topics.ts                       # topic registry + helpers
    javascript.ts                   # assembles the JavaScript topic
    python.ts                       # assembles the Python topic
    git.ts                          # Git lessons
    basics.ts functions.ts browser.ts advanced.ts async.ts projects.ts
    pyBasics.ts pyCollections.ts pyFunctions.ts pyOop.ts pyHero.ts pyProjects.ts
    types.ts
  lib/
    sandbox.ts                      # worker/iframe runner (JS + Python dispatch)
    pythonSandbox.ts                # Pyodide Web Worker runner
    gitCheck.ts                     # command normalisation + matching
    progress.tsx                    # localStorage store + backend push
    auth.tsx / authSession.ts       # login state, token storage
    api.ts                          # backend client
    highlight.ts                    # JS + shell tokenizers
```

## How exercises work

- **Code exercises** declare which names the tests read. Tests run inside a
  sandbox; pure code runs in a Web Worker that is terminated after a 7 second
  timeout, and code that touches the DOM runs in a sandboxed iframe.
- **Command exercises** (Git) normalise the typed command — whitespace, quotes
  and a leading `$` do not matter — and compare it against a list of accepted
  forms. Press Enter or the button to check. This is a drill: no real shell or
  repository is mutated.
- **Progress** is an exercise-id set in `localStorage` (`ilcode-progress-v1`),
  optionally mirrored to the backend. A lesson is complete when all of its
  exercises pass.

## Adding a topic

1. Write lessons in `src/content/<topic>.ts` (see `types.ts`).
2. Export a modules list and a lessons array.
3. Register the topic in `src/content/topics.ts`.

The drawer, landing page, topic route, lesson route and progress totals are
generated from that registry.

## Notes

- `fetch` in the sandbox is a local mock (`api.example.com`) so lessons work
  offline with the real `Response` shape.
- The DOM preview under the editor is a static snapshot; interactions are
  exercised by the checks.
- Local progress is per browser profile. Clearing site data resets it; a login
  restores what the backend has.

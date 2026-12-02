# vanilla.js

A zero-to-hero JavaScript course that runs entirely in the browser. Nineteen
lessons, thirty auto-checked exercises and four projects — no account, no
backend, no setup.

## What is inside

- **Lessons** — variables, types, operators, conditionals, loops, functions,
  arrays, objects, array methods, DOM, events, forms, closures, classes,
  modules, error handling, promises, async/await and fetch.
- **Editor on every page** — a highlighted editor with console output. Pure
  code runs in a Web Worker that can be terminated on a timeout; code that
  touches the DOM runs in a sandboxed iframe, and DOM lessons get a rendered
  preview.
- **Auto-checked exercises** — every exercise ships tests, three hints and a
  solution. Tests run inside the sandbox against the names your code declares.
- **Progress** — solved exercises are kept in `localStorage` under
  `vanilla-js-progress-v1`. Nothing leaves the browser.
- **Projects** — to-do list, quiz, weather app and calculator, each split into
  two verified checkpoints.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Layout

```
src/
  app/                     # routes: /, /projects, /learn/[slug]
  components/              # editor, runner, exercises, lesson shell, header
  content/                 # all lessons, exercises, tests, hints, solutions
    basics.ts  functions.ts  browser.ts  advanced.ts  async.ts  projects.ts
  lib/
    sandbox.ts             # iframe harness + postMessage runner
    progress.tsx           # localStorage store (useSyncExternalStore)
    highlight.ts           # tiny JS tokenizer for the editor overlay
```

## Adding a lesson

Append a `Lesson` to the right file in `src/content/` (see
`src/content/types.ts`). An exercise needs:

- `exports` — the identifiers the tests read, e.g. `["makeCounter"]`
- `tests` — each `code` string runs with `result`, `eq`, `ok`, `throws`,
  `logs` and `console` in scope
- `starter`, `hints`, `solution`

`src/content/index.ts` collects everything; the lesson page, curriculum,
progress totals and navigation pick it up automatically.

## Notes

- `fetch` inside the sandbox is a local mock (`api.example.com`) so lessons work
  offline with the real `Response` shape.
- The preview under the editor is a static snapshot of the sandbox DOM; clicks
  are exercised by the checks, not by the preview.
- Progress is per browser profile. Clearing site data resets it.

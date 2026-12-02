# ILCode

A hands-on coding school that runs in a browser tab. Two topics —
**JavaScript** and **Git** — with short lessons, a live editor or terminal,
auto-checked exercises, hints, solutions and progress that never leaves the
machine. No account, no backend, no setup.

## Topics

| Topic | Lessons | Checks | Notes |
| --- | --- | --- | --- |
| JavaScript | 19 + 4 projects | 30 | editor + sandboxed runner |
| Git | 9 | 9 | command line only — not GitHub |

The Git topic is deliberately scoped to the `git` command line. GitHub is a
hosting service built on top of Git; nothing in the topic needs an account or a
website. The scope is called out on the topic page, the drawer and the landing
page.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Layout

```
src/
  app/
    page.tsx                        # landing page
    topics/[topic]/page.tsx         # topic overview + curriculum
    topics/[topic]/[lesson]/page.tsx
  components/
    Drawer.tsx                      # topic drawer (global, header trigger)
    SiteHeader.tsx
    Curriculum.tsx                  # per-topic syllabus list
    LessonView.tsx
    ExerciseCard.tsx                # code + command exercise bodies
    CodeEditor.tsx / RunnerOutput.tsx / Playground.tsx
    TopicCards.tsx                  # landing topic cards
  content/
    topics.ts                       # topic registry + helpers
    javascript.ts                   # assembles the JavaScript topic
    git.ts                          # Git lessons
    basics.ts functions.ts browser.ts advanced.ts async.ts projects.ts
    types.ts
  lib/
    sandbox.ts                      # worker/iframe runner
    gitCheck.ts                     # command normalisation + matching
    progress.tsx                    # localStorage store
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
- **Progress** is stored in `localStorage` under `ilcode-progress-v1`, keyed
  by exercise id. A lesson is complete when all of its exercises pass.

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
- Progress is per browser profile. Clearing site data resets it.

import type { Lesson } from "./types";

export const pyHeroLessons: Lesson[] = [
  {
    slug: "errors-and-with",
    module: "py-hero",
    title: "Exceptions and context managers (with)",
    summary:
      "Handle failures with try/except/else/finally, define custom exceptions, and manage setup/cleanup with context managers.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "Python favours **EAFP** (*Easier to Ask for Forgiveness than Permission*): try the operation and catch the specific exception you expect rather than scattering defensive checks everywhere. Never write a bare `except:` — always name the exception class.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Catching specific errors and running cleanup",
        code: `def parse_port(raw):
    try:
        port = int(raw)
    except ValueError as err:
        raise ValueError(f"Invalid port: {raw!r}") from err
    else:
        if not (1 <= port <= 65535):
            raise ValueError("Port out of range")
        return port`,
      },
      {
        kind: "h",
        text: "Context managers with `with`",
      },
      {
        kind: "p",
        text: "A **context manager** guarantees cleanup runs when a block exits — even if an exception is raised inside it. You can build one in seconds with `@contextmanager` from `contextlib`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Building a reusable context manager",
        code: `from contextlib import contextmanager

@contextmanager
def managed_step(log, name):
    log.append(f"start:{name}")
    try:
        yield
    finally:
        log.append(f"end:{name}")`,
      },
    ],
    playground: {
      lang: "py",
      caption: "See try/finally guarantee cleanup even on errors",
      code: `from contextlib import contextmanager

@contextmanager
def trace(events, label):
    events.append(f"enter {label}")
    try:
        yield
    finally:
        events.append(f"exit {label}")

events = []
try:
    with trace(events, "job"):
        events.append("working")
        raise RuntimeError("boom")
except RuntimeError:
    events.append("caught")

print(events)`,
    },
    exercises: [
      {
        id: "py-parse-positive",
        title: "Validate positive integers with a custom error",
        task: "Define a custom exception class **ValidationError(ValueError)** and write **parse_positive_int(raw)** that:\n- rejects `bool` values (`True` / `False`) by raising `ValidationError`\n- converts `raw` with `int(raw)` (raising `ValidationError` on `ValueError` or `TypeError`)\n- raises `ValidationError` if the integer is `<= 0`\n- returns the integer otherwise.",
        starter: `class ValidationError(ValueError):
    pass

def parse_positive_int(raw):
    # validate and return positive int
    pass
`,
        hints: [
          "In Python, `isinstance(True, int)` is `True`! Check `if isinstance(raw, bool): raise ValidationError(...)` first.",
          "Wrap `int(raw)` in `try ... except (ValueError, TypeError) as err: raise ValidationError(...) from err`.",
          "Then check `if value <= 0: raise ValidationError(...)`.",
        ],
        solution: `class ValidationError(ValueError):
    pass

def parse_positive_int(raw):
    if isinstance(raw, bool):
        raise ValidationError("Booleans are not valid counts")
    try:
        value = int(raw)
    except (ValueError, TypeError) as err:
        raise ValidationError(f"Expected a whole number, got {raw!r}") from err
    if value <= 0:
        raise ValidationError("Number must be positive")
    return value`,
        exports: ["ValidationError", "parse_positive_int"],
        tests: [
          {
            id: "py-err-valid",
            label: "Parses valid ints and numeric strings",
            code: `eq(result.parse_positive_int("42"), 42)
eq(result.parse_positive_int(7), 7)`,
          },
          {
            id: "py-err-invalid",
            label: "Raises ValidationError on zero, negatives, bools, and junk",
            code: `throws(lambda: result.parse_positive_int(0), result.ValidationError)
throws(lambda: result.parse_positive_int(-5), result.ValidationError)
throws(lambda: result.parse_positive_int(True), result.ValidationError)
throws(lambda: result.parse_positive_int("abc"), result.ValidationError)`,
          },
        ],
      },
    ],
  },
  {
    slug: "generators",
    module: "py-hero",
    title: "Iterators, generators, and yield",
    summary:
      "Stream large or infinite sequences lazily with yield, generator expressions, and itertools.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "A function containing **`yield`** is a **generator**. Calling it does not run the body immediately — it returns a lazy iterator that produces one value at a time, pausing right after each `yield` and resuming on `next()`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "A lazy generator vs building a giant list in memory",
        code: `def countdown(start):
    while start > 0:
        yield start
        start -= 1

print(list(countdown(4)))  # [4, 3, 2, 1]

# Generator expression (uses parentheses, not brackets)
total = sum(n * n for n in range(1_000_000))`,
      },
      {
        kind: "p",
        text: "Because generators produce items on demand, they can even represent **infinite** streams like sensor ticks or Fibonacci numbers, paired with `itertools.islice` to pull only what you need.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "A generator can only be consumed **once**. If you need to iterate over the values multiple times, convert it to a `list` or `tuple` — or call the generator function again.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Pull slices from an infinite generator with itertools.islice",
      code: `from itertools import islice

def naturals(start=1):
    n = start
    while True:
        yield n
        n += 1

first_five_evens = list(islice((x for x in naturals() if x % 2 == 0), 5))
print(first_five_evens)`,
    },
    exercises: [
      {
        id: "py-fib-gen",
        title: "Build a lazy Fibonacci generator",
        task: "Write two functions:\n- **fibonacci()** — an infinite generator yielding `0, 1, 1, 2, 3, 5, 8, ...`\n- **take(n, iterable)** — returns a `list` of at most the first `n` items from any `iterable` (using `itertools.islice` or a loop).",
        starter: `from itertools import islice

def fibonacci():
    # yield Fibonacci numbers forever
    pass

def take(n, iterable):
    # return a list of the first n items
    pass
`,
        hints: [
          "Start with `a, b = 0, 1` and inside `while True:` do `yield a` then `a, b = b, a + b`.",
          "`list(islice(iterable, n))` handles both finite and infinite iterables safely.",
        ],
        solution: `from itertools import islice

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

def take(n, iterable):
    return list(islice(iterable, n))`,
        exports: ["fibonacci", "take"],
        tests: [
          {
            id: "py-gen-fib",
            label: "Yields the first 8 Fibonacci numbers lazily",
            code: `import inspect
gen = result.fibonacci()
ok(inspect.isgenerator(gen), "fibonacci() should be a generator")
eq(result.take(8, gen), [0, 1, 1, 2, 3, 5, 8, 13])`,
          },
          {
            id: "py-gen-take",
            label: "take() stops cleanly on short iterables",
            code: `eq(result.take(5, iter([10, 20])), [10, 20])
eq(result.take(0, result.fibonacci()), [])`,
          },
        ],
      },
    ],
  },
  {
    slug: "stdlib-and-typing",
    module: "py-hero",
    title: "Standard library power tools & type hints",
    summary:
      "Reach for Counter, defaultdict, json, re, and type annotations so your code stays concise and self-documenting.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "Python ships \"batteries included.\" Before writing boilerplate loops, check the standard library: `collections.Counter` counts items in one line, `defaultdict` groups without `.setdefault()` noise, `json` serializes data, and `re` extracts structured text.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Counter, defaultdict, and type hints working together",
        code: `from collections import Counter, defaultdict
import json

counts = Counter(["api", "db", "api", "cache"])
print(counts.most_common(2))  # [('api', 2), ('db', 1)]

groups: defaultdict[str, list[str]] = defaultdict(list)
for role, user in [("eng", "Ada"), ("eng", "Lin"), ("ops", "Sam")]:
    groups[role].append(user)`,
      },
      {
        kind: "h",
        text: "Type hints for clarity and tooling",
      },
      {
        kind: "p",
        text: "Type hints (`def total(prices: list[float]) -> float:`) do not change runtime behaviour — Python stays dynamically typed — but editors, `mypy`, and teammates can verify contracts before code ever runs.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "In Python 3.10+ you can write `int | None` directly; in 3.9 you can add `from __future__ import annotations` at the top of the file or import `Optional` from `typing`.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Use re + Counter + json on raw log lines",
      code: `from collections import Counter
import json
import re

logs = ["[INFO] /login", "[ERROR] /pay", "[INFO] /home", "[ERROR] /pay"]
levels = Counter(re.findall(r"\\[(INFO|ERROR)\\]", "\\n".join(logs)))
print(json.dumps(dict(levels), indent=2))`,
    },
    exercises: [
      {
        id: "py-log-summary",
        title: "Parse and count log levels",
        task: "Write **parse_log_counts(lines)** that accepts a list of log strings such as `\"[ERROR] timeout\"` or `\"[info] user signed in\"`. Extract the bracketed level at the start of each line (case-insensitive, normalized to uppercase) using `re`, and return a plain `dict` mapping each level to its count. Ignore lines that do not start with `[LEVEL]`.",
        starter: `from collections import Counter
import re

def parse_log_counts(lines):
    # match leading [LEVEL] and count occurrences
    pass
`,
        hints: [
          "A pattern like `r\"^\\[([A-Za-z]+)\\]\"` matches `[WORD]` at the start of a line.",
          "Collect matched `.upper()` strings in `Counter(...)` and return `dict(counts)`.",
        ],
        solution: `from collections import Counter
import re

PATTERN = re.compile(r"^\\[([A-Za-z]+)\\]")

def parse_log_counts(lines):
    counts = Counter()
    for line in lines:
        match = PATTERN.match(line.strip())
        if match:
            counts[match.group(1).upper()] += 1
    return dict(counts)`,
        exports: ["parse_log_counts"],
        tests: [
          {
            id: "py-log-basic",
            label: "Counts normalized log levels",
            code: `lines = ["[INFO] booted", "[error] timeout", "[INFO] ready", "ignore me", "[WARN] slow"]
eq(result.parse_log_counts(lines), {"INFO": 2, "ERROR": 1, "WARN": 1})`,
          },
          {
            id: "py-log-empty",
            label: "Returns empty dict when no lines match",
            code: `eq(result.parse_log_counts(["plain line"]), {})`,
          },
        ],
      },
    ],
  },
  {
    slug: "async-await",
    module: "py-hero",
    title: "Async Python: coroutines, await, and gather",
    summary:
      "Run concurrent I/O tasks with async def, await, and asyncio.gather without blocking on one request at a time.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "When code spends most of its time waiting on networks, APIs, or databases, `asyncio` lets a single thread juggle many tasks concurrently. An `async def` function returns a **coroutine**; `await` pauses that coroutine until its result is ready while other tasks make progress.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Sequential awaits vs concurrent asyncio.gather",
        code: `import asyncio

async def fetch_item(name):
    await asyncio.sleep(0.01)
    return f"data:{name}"

# Sequential: waits one after another
# Concurrent: launches all at once and preserves order
results = await asyncio.gather(
    fetch_item("users"),
    fetch_item("posts"),
    fetch_item("tags"),
)`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "In standalone `.py` scripts you start the event loop with `asyncio.run(main())`. Inside interactive browser runtimes (like this runner or Jupyter), an event loop is already active so you can `await` directly at top level.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "Calling an `async def` function without `await` does not run it — it just creates a coroutine object and triggers a warning if never awaited.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Run three async jobs concurrently with asyncio.gather",
      code: `import asyncio

async def job(name, delay):
    await asyncio.sleep(delay)
    return f"{name} done"

results = await asyncio.gather(
    job("A", 0.03),
    job("B", 0.01),
    job("C", 0.02),
)
print(results)`,
    },
    exercises: [
      {
        id: "py-async-gather",
        title: "Fetch multiple items concurrently",
        task: "Write an async function **fetch_all(keys, fetcher)** where `fetcher` is an `async def` function accepting one key and returning a value. Run `fetcher(key)` concurrently for every key using `asyncio.gather` and return the results as a `list` in the same order as `keys`. Return `[]` if `keys` is empty.",
        starter: `import asyncio

async def fetch_all(keys, fetcher):
    # run all fetcher(key) coroutines concurrently
    pass
`,
        hints: [
          "Guard `if not keys: return []` at the top.",
          "`await asyncio.gather(*(fetcher(k) for k in keys))` runs them all concurrently.",
          "Convert the result to `list(...)` before returning.",
        ],
        solution: `import asyncio

async def fetch_all(keys, fetcher):
    if not keys:
        return []
    results = await asyncio.gather(*(fetcher(key) for key in keys))
    return list(results)`,
        exports: ["fetch_all"],
        tests: [
          {
            id: "py-async-order",
            label: "Fetches concurrently and preserves key order",
            code: `import asyncio

async def fake_fetch(k):
    await asyncio.sleep(0.01 if k == "a" else 0.001)
    return k.upper()

out = await result.fetch_all(["a", "b", "c"], fake_fetch)
eq(out, ["A", "B", "C"])`,
          },
          {
            id: "py-async-empty",
            label: "Handles empty keys list",
            code: `async def noop(k):
    return k

eq(await result.fetch_all([], noop), [])`,
          },
        ],
      },
    ],
  },
];

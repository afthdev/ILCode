import type { Lesson } from "./types";

export const pyFunctionsLessons: Lesson[] = [
  {
    slug: "functions",
    module: "py-functions",
    title: "Functions, defaults, *args, and **kwargs",
    summary:
      "Write clean functions with keyword arguments, avoid the mutable-default trap, and accept flexible arguments.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "Functions are defined with `def`, can document themselves with a triple-quoted **docstring** on their first line, and accept positional or **keyword** arguments.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Parameters, keyword arguments, and flexible signatures",
        code: `def greet(name, greeting="Hello"):
    """Return a formatted greeting."""
    return f"{greeting}, {name}!"

print(greet("Ada"))
print(greet(greeting="Welcome", name="Grace"))

def log_event(event, *tags, **meta):
    print(event, tags, meta)

log_event("signup", "web", "pro", plan="annual")`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "**Never use a mutable value like `[]` or `{}` as a default argument.** Default values are evaluated **once** when `def` runs, not on each call — so every call would share the exact same list! Use `None` instead and create a fresh list inside the body.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "The safe pattern for optional lists or dicts",
        code: `def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags`,
      },
    ],
    playground: {
      lang: "py",
      caption: "See *args and **kwargs in action",
      code: `def summarize(title, *items, **options):
    prefix = options.get("prefix", "-")
    print(title)
    for item in items:
        print(f"  {prefix} {item}")

summarize("Checklist", "read", "practice", "ship", prefix="*")`,
    },
    exercises: [
      {
        id: "py-build-profile",
        title: "Build a flexible profile",
        task: "Write **build_profile(name, *skills, **meta)** that returns a dictionary containing:\n- `\"name\"`: `name`\n- `\"skills\"`: a `list` of the positional `*skills` arguments\n- every key/value from `**meta` merged in (with `name` and `skills` taking precedence if someone passes them in `meta`).",
        starter: `def build_profile(name, *skills, **meta):
    # build and return the profile dictionary
    pass
`,
        hints: [
          "`skills` arrives as a tuple; convert it with `list(skills)`.",
          "Start from `dict(meta)` or `{**meta, \"name\": name, \"skills\": list(skills)}`.",
        ],
        solution: `def build_profile(name, *skills, **meta):
    return {**meta, "name": name, "skills": list(skills)}`,
        exports: ["build_profile"],
        tests: [
          {
            id: "py-prof-full",
            label: "Includes name, skills list, and metadata",
            code: `eq(result.build_profile("Ada", "math", "python", role="engineer"), {"name": "Ada", "skills": ["math", "python"], "role": "engineer"})`,
          },
          {
            id: "py-prof-empty",
            label: "Handles zero extra skills or metadata",
            code: `eq(result.build_profile("Grace"), {"name": "Grace", "skills": []})`,
          },
        ],
      },
    ],
  },
  {
    slug: "lambdas-and-sorting",
    module: "py-functions",
    title: "First-class functions, lambdas, and sorting",
    summary:
      "Pass functions as values, sort complex records with lambda keys, and remember state with closures.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "Functions in Python are first-class objects: you can store them in lists or dicts, pass them to `sorted()`, `min()`, or `max()`, and return new functions from inside other functions.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Custom sort keys with lambda",
        code: `players = [
    {"name": "Ada", "score": 90},
    {"name": "Bob", "score": 95},
    {"name": "Cara", "score": 90},
]

# Sort by score descending, then name ascending
board = sorted(players, key=lambda p: (-p["score"], p["name"]))`,
      },
      {
        kind: "h",
        text: "Closures and nonlocal",
      },
      {
        kind: "p",
        text: "An inner function remembers variables from its enclosing scope. If you want to **reassign** (not just read) an enclosing variable, declare it `nonlocal`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "A closure that tracks its own count",
        code: `def make_counter(start=0):
    count = start
    def step():
        nonlocal count
        count += 1
        return count
    return step`,
      },
    ],
    playground: {
      lang: "py",
      caption: "Test multi-key sorting and closures",
      code: `items = [("pear", 3), ("apple", 5), ("fig", 5)]
ranked = sorted(items, key=lambda pair: (-pair[1], pair[0]))
print("Ranked:", ranked)

def make_adder(n):
    return lambda x: x + n

add_10 = make_adder(10)
print("add_10(5) =", add_10(5))`,
    },
    exercises: [
      {
        id: "py-rank-students",
        title: "Rank students cleanly",
        task: "Write **rank_students(students)** where `students` is a list of `{\"name\": str, \"score\": int}` dicts. Return a new list of **names** sorted by `score` descending, breaking ties alphabetically by `name` ascending.",
        starter: `def rank_students(students):
    # sort without mutating the input, then extract names
    pass
`,
        hints: [
          "Use `sorted(students, key=lambda s: (-s[\"score\"], s[\"name\"]))`.",
          "Wrap with a list comprehension `[s[\"name\"] for s in ordered]`.",
        ],
        solution: `def rank_students(students):
    ordered = sorted(students, key=lambda s: (-s["score"], s["name"]))
    return [s["name"] for s in ordered]`,
        exports: ["rank_students"],
        tests: [
          {
            id: "py-rank-tie",
            label: "Sorts by score desc, then name asc",
            code: `data = [{"name": "Zoe", "score": 85}, {"name": "Ada", "score": 95}, {"name": "Ben", "score": 85}]
eq(result.rank_students(data), ["Ada", "Ben", "Zoe"])`,
          },
          {
            id: "py-rank-empty",
            label: "Handles empty list",
            code: `eq(result.rank_students([]), [])`,
          },
        ],
      },
    ],
  },
  {
    slug: "decorators",
    module: "py-functions",
    title: "Decorators: wrapping behaviour cleanly",
    summary:
      "Understand @decorator syntax, preserve metadata with functools.wraps, and write reusable function wrappers.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "A **decorator** is a function that takes a function and returns a new wrapped function. The `@name` syntax is just shorthand for `fn = name(fn)`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "A decorator without magic",
        code: `import functools

def shout(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        result = fn(*args, **kwargs)
        return result.upper()
    return wrapper

@shout
def greet(name):
    return f"hello, {name}"

print(greet("ada"))        # "HELLO, ADA"
print(greet.__name__)      # "greet" (preserved by wraps!)`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Always apply `@functools.wraps(fn)` on your inner `wrapper` so the decorated function keeps its original `__name__` and `__doc__`.",
      },
      {
        kind: "p",
        text: "Decorators are everywhere in real Python: `@functools.lru_cache` for memoization, `@app.get(\"/\")` in web frameworks, `@pytest.fixture` in tests, and `@dataclass` for classes.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Run a simple memoizing decorator",
      code: `import functools

def memoize(fn):
    cache = {}
    @functools.wraps(fn)
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]
    return wrapper

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print("fib(30) =", fib(30))`,
    },
    exercises: [
      {
        id: "py-call-counter",
        title: "Write a call-counting decorator",
        task: "Write a decorator **count_calls(fn)** using `functools.wraps(fn)`. Each time the decorated function is called, increment an attribute `wrapper.calls` (starting at `0` before any call) and return `fn(*args, **kwargs)`.",
        starter: `import functools

def count_calls(fn):
    # wrap fn and track wrapper.calls
    pass
`,
        hints: [
          "Define `wrapper(*args, **kwargs)` inside `count_calls` with `@functools.wraps(fn)`.",
          "Set `wrapper.calls = 0` right before `return wrapper`.",
          "Inside `wrapper`, increment `wrapper.calls += 1` and return `fn(*args, **kwargs)`.",
        ],
        solution: `import functools

def count_calls(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return fn(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`,
        exports: ["count_calls"],
        tests: [
          {
            id: "py-dec-count",
            label: "Starts at 0 and increments per call",
            code: `@result.count_calls
def add(a, b):
    """Add two numbers."""
    return a + b

eq(add.calls, 0)
eq(add(2, 3), 5)
eq(add(4, 5), 9)
eq(add.calls, 2)`,
          },
          {
            id: "py-dec-wraps",
            label: "Preserves __name__ via functools.wraps",
            code: `@result.count_calls
def ping():
    return "pong"

eq(ping.__name__, "ping")`,
          },
        ],
      },
    ],
  },
];

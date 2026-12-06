import type { Lesson } from "./types";

export const pyBasicsLessons: Lesson[] = [
  {
    slug: "variables",
    module: "py-basics",
    title: "Variables, types, and f-strings",
    summary:
      "Bind names without type declarations, inspect values with type(), and format strings cleanly with f-strings.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "Python has no `let` or `const` keyword. You create a variable simply by assigning a value to a name with `=`. Names use **snake_case** by convention, and `UPPER_SNAKE_CASE` signals a constant by agreement.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Assigning values and checking their types",
        code: `name = "Ada"
age = 36
pi = 3.14159
is_ready = True
nothing = None

print(type(name))      # <class 'str'>
print(type(age))       # <class 'int'>
print(type(pi))        # <class 'float'>
print(type(is_ready))  # <class 'bool'>
print(type(nothing))   # <class 'NoneType'>`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Python variables are **dynamically typed** — a name is just a label pointing to an object in memory, not a fixed box. Still, values themselves have strict types: `\"3\" + 4` raises a `TypeError` instead of silently turning `4` into `\"4\"`.",
      },
      {
        kind: "h",
        text: "Formatting output with f-strings",
      },
      {
        kind: "p",
        text: "Prefix a string with `f` and put any expression inside `{...}`. You can even add format specifiers after a colon, like `:.2f` for two decimal places.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "f-strings are fast, readable, and support expressions",
        code: `user = "Grace"
score = 98.456

print(f"Hi {user}, you scored {score:.1f} points.")
print(f"Next year: {1 + 1}")`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Boolean literals in Python are capitalised: `True`, `False`, and `None`. Writing `true` or `null` causes a `NameError`.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Edit the variables and run Python right here",
      code: `name = "Ada"
language = "Python"
year = 2026
progress = 0.25

print(f"Hello, {name}! Welcome to {language} {year}.")
print(f"Completion: {progress:.0%}")`,
    },
    exercises: [
      {
        id: "py-variables-badge",
        title: "Build a learner badge",
        task: "Write a function **format_badge(name, level)** that returns an f-string in the exact format `\"<name> — Level <level>\"` (using an em-dash `—` surrounded by single spaces). For example, `format_badge(\"Ada\", 3)` returns `\"Ada — Level 3\"`.",
        starter: `def format_badge(name, level):
    # return the formatted string
    pass
`,
        hints: [
          "Prefix the string with `f` and wrap `name` and `level` in `{...}`.",
          "Make sure there is a single space on each side of `—`.",
          "One line is enough: `return f\"{name} — Level {level}\"`.",
        ],
        solution: `def format_badge(name, level):
    return f"{name} — Level {level}"`,
        exports: ["format_badge"],
        tests: [
          {
            id: "py-badge-ada",
            label: "Formats Ada's badge",
            code: `eq(result.format_badge("Ada", 3), "Ada — Level 3")`,
          },
          {
            id: "py-badge-grace",
            label: "Works with any name and level",
            code: `eq(result.format_badge("Grace", 10), "Grace — Level 10")`,
          },
          {
            id: "py-badge-str",
            label: "Returns a str",
            code: `eq(type(result.format_badge("Sam", 1)), str)`,
          },
        ],
      },
    ],
  },
  {
    slug: "numbers-and-strings",
    module: "py-basics",
    title: "Numbers, slicing, and string methods",
    summary:
      "Integer vs floor division, negative indexing, slice syntax [start:stop:step], and clean string manipulation.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "Python separates true division (`/`, always returns a `float`) from floor division (`//`, rounds down toward negative infinity). Powers use `**`, and remainders use `%`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Numeric operators you will use every day",
        code: `print(7 / 2)    # 3.5  (float)
print(7 // 2)   # 3    (int floor division)
print(7 % 2)    # 1    (remainder)
print(2 ** 10)  # 1024 (power)`,
      },
      {
        kind: "h",
        text: "Indexing and slicing sequences",
      },
      {
        kind: "p",
        text: "Strings (and lists and tuples) support zero-based indexing, **negative indexing** from the end (`-1` is the last character), and **slicing** with `[start:stop:step]` where `stop` is exclusive.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Slicing works on every sequence",
        code: `word = "Python"

print(word[0])     # 'P'
print(word[-1])    # 'n'
print(word[0:2])   # 'Py'
print(word[2:])    # 'thon'
print(word[::-1])  # 'nohtyP' (reversed)`,
      },
      {
        kind: "p",
        text: "Strings are **immutable** — methods like `.strip()`, `.lower()`, `.replace()`, `.split()`, and `.join()` always return a new string rather than changing the original.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Everyday string methods",
        code: `raw = "  ada lovelace  "
clean = raw.strip().title()   # "Ada Lovelace"
parts = clean.split()         # ["Ada", "Lovelace"]
slug = "-".join(parts).lower() # "ada-lovelace"`,
      },
    ],
    playground: {
      lang: "py",
      caption: "Experiment with slices and string methods",
      code: `phrase = "  Learn Python Step By Step  "
cleaned = phrase.strip()

print("Cleaned:", cleaned)
print("Words:", cleaned.split())
print("First 5:", cleaned[:5])
print("Reversed:", cleaned[::-1])`,
    },
    exercises: [
      {
        id: "py-palindrome",
        title: "Check for a palindrome",
        task: "Write **is_palindrome(text)** that returns `True` if `text` reads the same forwards and backwards, ignoring spaces and letter case. For example, `\"Never odd or even\"` → `True`, `\"Python\"` → `False`.",
        starter: `def is_palindrome(text):
    # normalize spaces and case, then compare with reversed
    pass
`,
        hints: [
          "Remove spaces with `text.replace(\" \", \"\")` and lowercase with `.lower()`.",
          "You can reverse any string `s` with slice syntax `s[::-1]`.",
          "Return `normalized == normalized[::-1]`.",
        ],
        solution: `def is_palindrome(text):
    normalized = text.replace(" ", "").lower()
    return normalized == normalized[::-1]`,
        exports: ["is_palindrome"],
        tests: [
          {
            id: "py-pal-true",
            label: "Handles spaces and mixed case",
            code: `eq(result.is_palindrome("Never odd or even"), True)`,
          },
          {
            id: "py-pal-single",
            label: "Handles single words",
            code: `eq(result.is_palindrome("Racecar"), True)`,
          },
          {
            id: "py-pal-false",
            label: "Returns False for non-palindromes",
            code: `eq(result.is_palindrome("Python"), False)`,
          },
        ],
      },
    ],
  },
  {
    slug: "conditionals",
    module: "py-basics",
    title: "Truthiness, comparisons, and if / elif / else",
    summary:
      "Branch with indentation, chain comparisons like 0 <= x <= 100, and understand Pythonic truthiness.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "Python uses **indentation** (4 spaces per level) instead of curly braces `{}` to define blocks. Every `if`, `elif`, and `else` header ends with a colon `:`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Chained comparisons and logical words",
        code: `temp = 22

if temp < 0:
    label = "freezing"
elif 0 <= temp <= 25:
    label = "mild"
else:
    label = "hot"`,
      },
      {
        kind: "p",
        text: "Logical operators are plain English words: `and`, `or`, `not`. And instead of checking `len(items) == 0`, Python lets you check **truthiness** directly.",
      },
      {
        kind: "list",
        items: [
          "**Falsy values**: `False`, `None`, `0`, `0.0`, `\"\"`, `[]`, `{}`, `set()`, `()`.",
          "**Truthy values**: almost everything else — any non-empty string, list, dict, or non-zero number.",
          "Always compare against `None` using **`is None`** or **`is not None`**, never `== None`.",
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "`==` checks value equality (`[1, 2] == [1, 2]` is `True`), whereas `is` checks object identity (whether two names point to the exact same object in memory).",
      },
    ],
    playground: {
      lang: "py",
      caption: "Test truthiness and chained bounds",
      code: `items = []
score = 84

if not items:
    print("Cart is empty")

if 80 <= score < 90:
    print("Solid B!")`,
    },
    exercises: [
      {
        id: "py-grade",
        title: "Classify a numeric score",
        task: "Write **classify_grade(score)** that returns:\n- `\"Invalid\"` when `score < 0` or `score > 100`\n- `\"A\"` for 90–100\n- `\"B\"` for 80–89\n- `\"C\"` for 70–79\n- `\"D\"` for 60–69\n- `\"F\"` for 0–59",
        starter: `def classify_grade(score):
    # handle out-of-range scores first
    pass
`,
        hints: [
          "Check `if not (0 <= score <= 100): return \"Invalid\"` right at the top.",
          "After that guard, `elif score >= 90:` down to `else: return \"F\"` handles every band cleanly.",
        ],
        solution: `def classify_grade(score):
    if not (0 <= score <= 100):
        return "Invalid"
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    elif score >= 60:
        return "D"
    else:
        return "F"`,
        exports: ["classify_grade"],
        tests: [
          {
            id: "py-grade-invalid",
            label: "Rejects scores outside 0–100",
            code: `eq(result.classify_grade(-1), "Invalid")
eq(result.classify_grade(105), "Invalid")`,
          },
          {
            id: "py-grade-bands",
            label: "Maps boundary scores accurately",
            code: `eq(result.classify_grade(100), "A")
eq(result.classify_grade(90), "A")
eq(result.classify_grade(80), "B")
eq(result.classify_grade(70), "C")
eq(result.classify_grade(60), "D")
eq(result.classify_grade(0), "F")`,
          },
        ],
      },
    ],
  },
  {
    slug: "loops",
    module: "py-basics",
    title: "Loops: for, while, range, and enumerate",
    summary:
      "Iterate directly over items, generate numeric ranges, and pair values with indices cleanly.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "In Python, `for` loops iterate directly over items of any iterable — no `for (let i = 0; i < n; i++)` boilerplate needed. When you do need numbers, use `range()`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "for, range, enumerate, and zip",
        code: `langs = ["Python", "Rust", "Go"]

for lang in langs:
    print(lang)

for i, lang in enumerate(langs, start=1):
    print(f"{i}. {lang}")

for n in range(2, 10, 2):
    print(n)  # 2, 4, 6, 8`,
      },
      {
        kind: "p",
        text: "Use `while` when you do not know in advance how many iterations you need, and use `break` to exit early or `continue` to skip to the next iteration.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Pairing two sequences with zip()",
        code: `names = ["Ada", "Grace"]
roles = ["engineer", "admiral"]

for name, role in zip(names, roles):
    print(f"{name}: {role}")`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Reach for `enumerate(items)` instead of `range(len(items))` whenever you want both the index and the element.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Play with range, enumerate, and zip",
      code: `tasks = ["read", "code", "test"]
for step, task in enumerate(tasks, start=1):
    print(f"Step {step}: {task}")

total = 0
for n in range(1, 6):
    total += n
print("Sum 1..5 =", total)`,
    },
    exercises: [
      {
        id: "py-fizzbuzz",
        title: "FizzBuzz, collected",
        task: "Write **fizzbuzz(n)** that returns a list of length `n` for numbers `1` through `n`: `\"FizzBuzz\"` when divisible by 15, `\"Fizz\"` when divisible by 3, `\"Buzz\"` when divisible by 5, and the integer itself otherwise.",
        starter: `def fizzbuzz(n):
    out = []
    # loop from 1 to n inclusive
    return out
`,
        hints: [
          "Use `range(1, n + 1)` so `n` itself is included.",
          "Check `i % 15 == 0` before checking `3` or `5` individually.",
          "Append the string or integer to `out` with `out.append(...)`.",
        ],
        solution: `def fizzbuzz(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(i)
    return out`,
        exports: ["fizzbuzz"],
        tests: [
          {
            id: "py-fb-15",
            label: "Produces 1..15 accurately",
            code: `eq(result.fizzbuzz(15), [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"])`,
          },
          {
            id: "py-fb-0",
            label: "Returns [] when n is 0",
            code: `eq(result.fizzbuzz(0), [])`,
          },
        ],
      },
    ],
  },
];

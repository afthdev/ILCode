import type { Lesson } from "./types";

export const pyCollectionsLessons: Lesson[] = [
  {
    slug: "lists-and-tuples",
    module: "py-collections",
    title: "Lists, tuples, and unpacking",
    summary:
      "Mutable lists vs immutable tuples, sequence unpacking with *, and avoiding shared-reference bugs.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "A **list** (`[...]`) is ordered and mutable — you grow, shrink, and reorder it. A **tuple** (`(...)`) is ordered and immutable — great for fixed records like `(x, y)` coordinates or returning multiple values from a function.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Lists mutate; tuples stay fixed",
        code: `scores = [10, 20, 30]
scores.append(40)
last = scores.pop()        # 40

point = (3, 4)
x, y = point               # tuple unpacking
first, *rest = [1, 2, 3, 4]  # first=1, rest=[2, 3, 4]`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Assigning `b = a` does **not** copy a list — both names point to the same list! Use `b = a.copy()` or `b = list(a)` when you want an independent list. Also note `nums.sort()` mutates in place and returns `None`, while `sorted(nums)` returns a new sorted list.",
      },
      {
        kind: "h",
        text: "Swapping without a temp variable",
      },
      {
        kind: "p",
        text: "Tuple packing and unpacking lets you swap two variables in one expressive line: `a, b = b, a`.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Try unpacking and sorted() vs .sort()",
      code: `nums = [4, 1, 9, 2]
ordered = sorted(nums)

print("Original:", nums)
print("Sorted copy:", ordered)

head, *middle, tail = ordered
print(f"head={head}, middle={middle}, tail={tail}")`,
    },
    exercises: [
      {
        id: "py-stats-tuple",
        title: "Summarize numbers into a tuple",
        task: "Write **summarize(numbers)** that takes a non-empty list of numbers and returns a 3-tuple `(minimum, maximum, average)` where `average` is rounded to 2 decimal places using `round(..., 2)`.",
        starter: `def summarize(numbers):
    # return (minimum, maximum, average)
    pass
`,
        hints: [
          "Python has built-ins `min(numbers)`, `max(numbers)`, and `sum(numbers)`.",
          "Compute average as `round(sum(numbers) / len(numbers), 2)`.",
          "Return `(low, high, avg)` without modifying `numbers`.",
        ],
        solution: `def summarize(numbers):
    low = min(numbers)
    high = max(numbers)
    avg = round(sum(numbers) / len(numbers), 2)
    return (low, high, avg)`,
        exports: ["summarize"],
        tests: [
          {
            id: "py-stats-basic",
            label: "Computes (min, max, avg) tuple",
            code: `eq(result.summarize([10, 20, 30]), (10, 30, 20.0))`,
          },
          {
            id: "py-stats-round",
            label: "Rounds average to 2 decimals",
            code: `eq(result.summarize([1, 2, 4]), (1, 4, 2.33))`,
          },
          {
            id: "py-stats-type",
            label: "Returns a tuple",
            code: `eq(type(result.summarize([5])), tuple)`,
          },
        ],
      },
    ],
  },
  {
    slug: "dicts-and-sets",
    module: "py-collections",
    title: "Dictionaries and sets",
    summary:
      "Fast key-value lookups with .get() and .items(), plus unique collections and set algebra.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "A **dict** maps unique keys to values with O(1) lookup. Prefer `.get(key, default)` over `d[key]` when a key might be missing so you do not crash with a `KeyError`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Safe dictionary reads, iteration, and merging",
        code: `counts = {"apples": 2, "pears": 5}
print(counts.get("bananas", 0))  # 0

for fruit, qty in counts.items():
    print(f"{fruit}: {qty}")

merged = counts | {"bananas": 3}  # Python 3.9+ dict union`,
      },
      {
        kind: "h",
        text: "Sets: unique items and algebra",
      },
      {
        kind: "p",
        text: "A **set** stores unique, hashable items with instant membership tests (`x in seen`) and mathematical operations: union (`|`), intersection (`&`), and difference (`-`).",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Deduplicating and comparing groups",
        code: `a = {"python", "sql", "git"}
b = {"python", "docker", "git"}

print(a & b)  # {'python', 'git'} — in both
print(a - b)  # {'sql'} — only in a
print(a | b)  # all four tags`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`{}` creates an empty **dict**, not an empty set! Always write `set()` for an empty set.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Count frequencies and inspect set intersections",
      code: `words = ["red", "blue", "red", "green", "blue", "red"]
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

print("Counts:", counts)
print("Unique:", sorted(set(words)))`,
    },
    exercises: [
      {
        id: "py-word-counts",
        title: "Count words in text",
        task: "Write **word_counts(text)** that splits `text` on whitespace, lowercases each word, and returns a dictionary mapping each word to how many times it appeared.",
        starter: `def word_counts(text):
    counts = {}
    # split and count
    return counts
`,
        hints: [
          "`text.lower().split()` handles mixed case and extra whitespace cleanly.",
          "Update with `counts[word] = counts.get(word, 0) + 1`.",
        ],
        solution: `def word_counts(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts`,
        exports: ["word_counts"],
        tests: [
          {
            id: "py-wc-basic",
            label: "Counts lowercased words",
            code: `eq(result.word_counts("Python is fun and python is fast"), {"python": 2, "is": 2, "fun": 1, "and": 1, "fast": 1})`,
          },
          {
            id: "py-wc-empty",
            label: "Handles empty string",
            code: `eq(result.word_counts("   "), {})`,
          },
        ],
      },
      {
        id: "py-common-tags",
        title: "Find shared tags",
        task: "Write **common_tags(first, second)** that takes two lists of strings (possibly with duplicates or mixed case), normalizes them to lowercase, and returns a **sorted list** of tags present in both.",
        starter: `def common_tags(first, second):
    # use sets to intersect normalized tags
    pass
`,
        hints: [
          "Convert each list into a set of lowercased strings: `{t.lower() for t in first}`.",
          "Intersect with `&` and pass the result to `sorted(...)`.",
        ],
        solution: `def common_tags(first, second):
    a = {tag.lower() for tag in first}
    b = {tag.lower() for tag in second}
    return sorted(a & b)`,
        exports: ["common_tags"],
        tests: [
          {
            id: "py-tags-match",
            label: "Finds sorted case-insensitive intersection",
            code: `eq(result.common_tags(["Python", "Web", "API"], ["api", "CLI", "python"]), ["api", "python"])`,
          },
          {
            id: "py-tags-none",
            label: "Returns [] when disjoint",
            code: `eq(result.common_tags(["a"], ["b"]), [])`,
          },
        ],
      },
    ],
  },
  {
    slug: "comprehensions",
    module: "py-collections",
    title: "List, dict, and set comprehensions",
    summary:
      "Transform and filter data in one readable expression — plus any() and all() for crisp predicates.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "Instead of creating an empty list and calling `.append()` inside a loop, Python lets you build lists, dicts, and sets directly with **comprehensions**.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Transforming and filtering in one expression",
        code: `nums = [1, 2, 3, 4, 5, 6]

squares = [n * n for n in nums]
evens = [n for n in nums if n % 2 == 0]
labels = {n: ("even" if n % 2 == 0 else "odd") for n in nums}`,
      },
      {
        kind: "p",
        text: "Pair comprehensions (or generator expressions) with **`any()`** and **`all()`** to answer questions about entire collections without writing manual flag variables.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Checking conditions across a sequence",
        code: `scores = [72, 85, 91]

all_passed = all(s >= 60 for s in scores)   # True
any_perfect = any(s == 100 for s in scores) # False`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Keep comprehensions shallow. If a comprehension needs more than two `for` clauses or complex nested `if/else` logic, a plain `for` loop is easier to read.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Experiment with list and dict comprehensions",
      code: `users = [
    {"name": "Ada", "active": True, "score": 95},
    {"name": "Bob", "active": False, "score": 40},
    {"name": "Grace", "active": True, "score": 88},
]

active_scores = {u["name"]: u["score"] for u in users if u["active"]}
print(active_scores)
print("Any below 50?", any(u["score"] < 50 for u in users))`,
    },
    exercises: [
      {
        id: "py-passing-map",
        title: "Summarize passing students",
        task: "Given a list of `(name, score)` tuples, write **passing_scores(records, cutoff=60)** that returns a dictionary mapping each passing student's **title-cased name** (`.strip().title()`) to their score, including only records where `score >= cutoff`.",
        starter: `def passing_scores(records, cutoff=60):
    # use a dict comprehension
    pass
`,
        hints: [
          "Unpack each tuple inside the comprehension: `for name, score in records`.",
          "Filter with `if score >= cutoff` at the end of the comprehension.",
        ],
        solution: `def passing_scores(records, cutoff=60):
    return {name.strip().title(): score for name, score in records if score >= cutoff}`,
        exports: ["passing_scores"],
        tests: [
          {
            id: "py-pass-default",
            label: "Filters with default cutoff 60",
            code: `eq(result.passing_scores([(" ada ", 92), ("bob", 59), ("grace", 60)]), {"Ada": 92, "Grace": 60})`,
          },
          {
            id: "py-pass-custom",
            label: "Respects custom cutoff",
            code: `eq(result.passing_scores([("ada", 92), ("grace", 80)], cutoff=90), {"Ada": 92})`,
          },
        ],
      },
    ],
  },
];

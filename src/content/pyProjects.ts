import type { Lesson } from "./types";

export const pyProjectLessons: Lesson[] = [
  {
    slug: "project-expenses",
    module: "projects",
    title: "Project: Expense tracker",
    summary:
      "Combine immutable-style pure helpers, dict aggregation, and clean formatted reporting in a real tracker.",
    minutes: 30,
    blocks: [
      {
        kind: "p",
        text: "Real utilities separate **data transformations** from **presentation**. First you keep your expense records clean and compute totals; then you format those totals into human-readable lines.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Each expense is a clean dictionary",
        code: `{"title": "Coffee", "category": "food", "amount": 4.5}`,
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Core** — `add_expense`, `total_by_category`, and `top_category` stay pure without mutating caller lists.",
          "**Report** — `format_report` turns the aggregated data into sorted, aligned summary lines.",
        ],
      },
    ],
    exercises: [
      {
        id: "py-exp-core",
        title: "Checkpoint 1 — core expense helpers",
        task: "Write three functions that never mutate the input `expenses` list:\n- **add_expense(expenses, title, category, amount)** — raise `ValueError` if `amount <= 0`; otherwise return a **new list** with `{\"title\": title.strip(), \"category\": category.strip().lower(), \"amount\": float(amount)}` appended.\n- **total_by_category(expenses)** — return a `dict` mapping each category to its summed amount rounded to 2 decimals.\n- **top_category(expenses)** — return the category name with the highest total (or `None` if `expenses` is empty).",
        starter: `def add_expense(expenses, title, category, amount):
    # validate amount and return a new list
    pass

def total_by_category(expenses):
    # sum amounts per category
    pass

def top_category(expenses):
    # return highest-spend category or None
    pass
`,
        hints: [
          "Return `[*expenses, {...}]` or `expenses + [{...}]` so the original list stays untouched.",
          "In `total_by_category`, accumulate totals and round each value with `round(v, 2)` at the end.",
          "In `top_category`, `max(totals.items(), key=lambda pair: pair[1])[0]` picks the largest category.",
        ],
        solution: `def add_expense(expenses, title, category, amount):
    if amount <= 0:
        raise ValueError("Amount must be positive")
    entry = {
        "title": title.strip(),
        "category": category.strip().lower(),
        "amount": float(amount),
    }
    return [*expenses, entry]

def total_by_category(expenses):
    totals = {}
    for item in expenses:
        cat = item["category"]
        totals[cat] = totals.get(cat, 0.0) + item["amount"]
    return {cat: round(total, 2) for cat, total in totals.items()}

def top_category(expenses):
    totals = total_by_category(expenses)
    if not totals:
        return None
    return max(totals.items(), key=lambda pair: pair[1])[0]`,
        exports: ["add_expense", "total_by_category", "top_category"],
        tests: [
          {
            id: "py-exp-add",
            label: "Adds normalized expense without mutating input",
            code: `base = []
out = result.add_expense(base, "  Lunch ", "Food", 12)
eq(base, [])
eq(out, [{"title": "Lunch", "category": "food", "amount": 12.0}])
throws(lambda: result.add_expense(base, "Bad", "food", 0), ValueError)`,
          },
          {
            id: "py-exp-totals",
            label: "Computes totals by category and top category",
            code: `items = [
    {"title": "Tea", "category": "food", "amount": 3.5},
    {"title": "Train", "category": "travel", "amount": 25.0},
    {"title": "Dinner", "category": "food", "amount": 18.25},
]
eq(result.total_by_category(items), {"food": 21.75, "travel": 25.0})
eq(result.top_category(items), "travel")
eq(result.top_category([]), None)`,
          },
        ],
      },
      {
        id: "py-exp-report",
        title: "Checkpoint 2 — format the report",
        task: "Write **format_report(expenses)** that aggregates `expenses` by category, sorts categories from **highest spend to lowest** (breaking ties alphabetically), and returns a single multi-line string where each line has the form `\"<category>: $<amount:.2f>\"`, followed by a final line `\"Total: $<grand_total:.2f>\"`.\n\nWhen `expenses` is empty, return `\"No expenses recorded.\"`.",
        starter: `def format_report(expenses):
    # build sorted category lines + total line
    pass
`,
        hints: [
          "Compute category totals in a dict first.",
          "Sort `totals.items()` with `key=lambda pair: (-pair[1], pair[0])`.",
          "Format each money value with `f\"{val:.2f}\"` and join lines with `\"\\n\".join(lines)`.",
        ],
        solution: `def format_report(expenses):
    if not expenses:
        return "No expenses recorded."
    totals = {}
    for item in expenses:
        cat = item["category"]
        totals[cat] = totals.get(cat, 0.0) + item["amount"]
    ordered = sorted(totals.items(), key=lambda pair: (-pair[1], pair[0]))
    lines = [f"{cat}: \${amt:.2f}" for cat, amt in ordered]
    grand = sum(totals.values())
    lines.append(f"Total: \${grand:.2f}")
    return "\\n".join(lines)`,
        exports: ["format_report"],
        tests: [
          {
            id: "py-rep-empty",
            label: "Handles empty expenses",
            code: `eq(result.format_report([]), "No expenses recorded.")`,
          },
          {
            id: "py-rep-lines",
            label: "Formats sorted category totals and grand total",
            code: `items = [
    {"title": "Coffee", "category": "food", "amount": 4.5},
    {"title": "Cab", "category": "travel", "amount": 15},
    {"title": "Snack", "category": "food", "amount": 10.5},
]
expected = "food: $15.00\\ntravel: $15.00\\nTotal: $30.00"
eq(result.format_report(items), expected)`,
          },
        ],
      },
    ],
  },
  {
    slug: "project-lru-cache",
    module: "projects",
    title: "Project: LRU Cache & decorator",
    summary:
      "Build an OrderedDict-backed Least Recently Used cache from scratch, then expose it as a reusable Python decorator.",
    minutes: 35,
    blocks: [
      {
        kind: "p",
        text: "An **LRU (Least Recently Used) cache** stores up to `capacity` results. When the cache is full and a new key arrives, it evicts whichever key has not been touched for the longest time. `collections.OrderedDict` gives O(1) `.move_to_end()` and `.popitem(last=False)`.",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Cache engine** — `LRUCache(capacity)` tracks hits, misses, and recency order.",
          "**Decorator** — `@cached(capacity)` wraps any function with an `LRUCache` and exposes `.cache_stats()`.",
        ],
      },
    ],
    exercises: [
      {
        id: "py-lru-class",
        title: "Checkpoint 1 — LRUCache class",
        task: "Implement **LRUCache(capacity)** using `collections.OrderedDict`:\n- Raise `ValueError` if `capacity <= 0`.\n- `get(key)` returns the cached value and marks `key` as most-recently-used (incrementing `hits`), or returns `None` if missing (incrementing `misses`).\n- `put(key, value)` inserts or updates `key` as most-recently-used, evicting the least-recently-used item if size exceeds `capacity`.\n- `stats()` returns `{\"hits\": ..., \"misses\": ..., \"size\": ...}`.",
        starter: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        # validate capacity and initialize OrderedDict + counters
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass

    def stats(self):
        pass
`,
        hints: [
          "On hit in `get`, call `self._store.move_to_end(key)` before returning `self._store[key]`.",
          "In `put`, if `key` is already in `self._store`, update and `move_to_end(key)`; otherwise insert and if `len(self._store) > self.capacity`, call `self._store.popitem(last=False)`.",
        ],
        solution: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("Capacity must be positive")
        self.capacity = capacity
        self._store = OrderedDict()
        self.hits = 0
        self.misses = 0

    def get(self, key):
        if key not in self._store:
            self.misses += 1
            return None
        self.hits += 1
        self._store.move_to_end(key)
        return self._store[key]

    def put(self, key, value):
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = value
        if len(self._store) > self.capacity:
            self._store.popitem(last=False)

    def stats(self):
        return {"hits": self.hits, "misses": self.misses, "size": len(self._store)}`,
        exports: ["LRUCache"],
        tests: [
          {
            id: "py-lru-evict",
            label: "Evicts least recently used key and updates recency on get",
            code: `throws(lambda: result.LRUCache(0), ValueError)
c = result.LRUCache(2)
c.put("a", 1)
c.put("b", 2)
eq(c.get("a"), 1)   # "a" is now most recent; "b" is LRU
c.put("c", 3)       # evicts "b"
eq(c.get("b"), None)
eq(c.get("c"), 3)
eq(c.stats(), {"hits": 2, "misses": 1, "size": 2})`,
          },
        ],
      },
      {
        id: "py-lru-decorator",
        title: "Checkpoint 2 — @cached(capacity) decorator",
        task: "Write a decorator factory **cached(capacity=16)** using `functools.wraps` that caches positional calls `(args)` in an `OrderedDict` (evicting LRU when exceeding `capacity`). Attach a helper `wrapper.cache_stats()` returning `{\"hits\": hits, \"misses\": misses, \"size\": len(cache)}`.",
        starter: `from collections import OrderedDict
import functools

def cached(capacity=16):
    # return a decorator that wraps fn with an LRU cache
    pass
`,
        hints: [
          "A decorator that takes arguments needs three nested functions: `cached(capacity)` → `decorator(fn)` → `wrapper(*args)`.",
          "Note that cached return values might legitimately be `None` or `0` — check `if args in cache:` rather than `cache.get(args) is None`!",
        ],
        solution: `from collections import OrderedDict
import functools

def cached(capacity=16):
    if capacity <= 0:
        raise ValueError("Capacity must be positive")

    def decorator(fn):
        cache = OrderedDict()
        stats = {"hits": 0, "misses": 0}

        @functools.wraps(fn)
        def wrapper(*args):
            if args in cache:
                stats["hits"] += 1
                cache.move_to_end(args)
                return cache[args]
            stats["misses"] += 1
            value = fn(*args)
            cache[args] = value
            if len(cache) > capacity:
                cache.popitem(last=False)
            return value

        wrapper.cache_stats = lambda: {
            "hits": stats["hits"],
            "misses": stats["misses"],
            "size": len(cache),
        }
        return wrapper

    return decorator`,
        exports: ["cached"],
        tests: [
          {
            id: "py-cached-works",
            label: "Caches results, handles None values, and tracks stats",
            code: `calls = [0]

@result.cached(2)
def compute(x):
    calls[0] += 1
    return None if x == 0 else x * 10

eq(compute(0), None)
eq(compute(0), None)
eq(compute(2), 20)
eq(compute(3), 30)  # evicts (0,)
eq(compute(0), None)
eq(calls[0], 4)
eq(compute.__name__, "compute")
eq(compute.cache_stats(), {"hits": 1, "misses": 4, "size": 2})`,
          },
        ],
      },
    ],
  },
  {
    slug: "project-pipeline",
    module: "projects",
    title: "Project: Streaming data pipeline",
    summary:
      "Process raw CSV-like order lines lazily with generators and aggregate revenue into a structured report.",
    minutes: 35,
    blocks: [
      {
        kind: "p",
        text: "Data pipelines shine in Python when each stage is a small, testable generator: parse raw lines → filter valid records → aggregate metrics.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Input line format: order_id,customer,region,qty,unit_price",
        code: `lines = [
    "101,Ada,EU,2,15.0",
    "# comment or blank line",
    "102,Grace,US,1,40.0",
]`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Using `yield` in the parsing and filtering stages means you never hold intermediate lists in memory until the final summary step.",
      },
    ],
    exercises: [
      {
        id: "py-pipe-stream",
        title: "Checkpoint 1 — lazy parse & filter generators",
        task: "Write two generator functions:\n- **parse_orders(lines)** — skips blank lines and lines starting with `#`, splits valid CSV rows `order_id,customer,region,qty,unit_price`, and yields dicts `{\"id\": str, \"customer\": str, \"region\": str, \"total\": round(int(qty) * float(unit_price), 2)}`. Skip malformed rows where conversion fails or fields != 5.\n- **filter_min_total(orders, min_total)** — yields only orders whose `order[\"total\"] >= min_total`.",
        starter: `def parse_orders(lines):
    # yield parsed order dicts lazily
    pass

def filter_min_total(orders, min_total):
    # yield orders meeting min_total
    pass
`,
        hints: [
          "Check `line = raw.strip()`; `if not line or line.startswith(\"#\"): continue`.",
          "Wrap `int(qty)` and `float(price)` in `try ... except ValueError: continue`.",
        ],
        solution: `def parse_orders(lines):
    for raw in lines:
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) != 5:
            continue
        order_id, customer, region, qty_str, price_str = parts
        try:
            qty = int(qty_str)
            price = float(price_str)
        except ValueError:
            continue
        yield {
            "id": order_id,
            "customer": customer,
            "region": region,
            "total": round(qty * price, 2),
        }

def filter_min_total(orders, min_total):
    for order in orders:
        if order["total"] >= min_total:
            yield order`,
        exports: ["parse_orders", "filter_min_total"],
        tests: [
          {
            id: "py-pipe-gen",
            label: "Streams parsed orders and skips invalid lines",
            code: `import inspect
raw = ["# header", "", "101, Ada , EU, 2, 12.5", "bad,row", "102,Grace,US,x,10", "103,Lin,EU,1,5.0"]
gen = result.parse_orders(raw)
ok(inspect.isgenerator(gen), "parse_orders must be a generator")
filtered = list(result.filter_min_total(gen, 10.0))
eq(filtered, [{"id": "101", "customer": "Ada", "region": "EU", "total": 25.0}])`,
          },
        ],
      },
      {
        id: "py-pipe-summary",
        title: "Checkpoint 2 — aggregate revenue summary",
        task: "Write **build_summary(lines, min_total=0)** that streams `lines` through your pipeline (keeping orders with `total >= min_total`) and returns a dictionary:\n- `\"count\"`: number of included orders\n- `\"revenue\"`: grand total rounded to 2 decimals\n- `\"by_region\"`: dict of `{region: rounded_total}`\n- `\"top_customer\"`: customer with highest total spend (break ties alphabetically; `None` if no orders).",
        starter: `def build_summary(lines, min_total=0):
    # parse, filter, and aggregate into the summary dict
    pass
`,
        hints: [
          "You can include your `parse_orders` logic or loop over parsed orders directly inside `build_summary` (each exercise runs in isolation, so keep helper logic self-contained in this editor!).",
          "To break customer ties alphabetically when maximizing spend, use `min(customers.items(), key=lambda p: (-p[1], p[0]))[0]`.",
        ],
        solution: `def build_summary(lines, min_total=0):
    by_region = {}
    by_customer = {}
    count = 0
    revenue = 0.0

    for raw in lines:
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) != 5:
            continue
        _, customer, region, qty_str, price_str = parts
        try:
            total = round(int(qty_str) * float(price_str), 2)
        except ValueError:
            continue
        if total < min_total:
            continue
        count += 1
        revenue += total
        by_region[region] = by_region.get(region, 0.0) + total
        by_customer[customer] = by_customer.get(customer, 0.0) + total

    top_customer = (
        min(by_customer.items(), key=lambda pair: (-pair[1], pair[0]))[0]
        if by_customer
        else None
    )
    return {
        "count": count,
        "revenue": round(revenue, 2),
        "by_region": {k: round(v, 2) for k, v in by_region.items()},
        "top_customer": top_customer,
    }`,
        exports: ["build_summary"],
        tests: [
          {
            id: "py-sum-full",
            label: "Aggregates count, revenue, regions, and top customer",
            code: `rows = [
    "# orders",
    "1,Ada,EU,2,20.0",
    "2,Grace,US,1,40.0",
    "3,Bob,EU,1,5.0",
]
eq(result.build_summary(rows, min_total=10), {
    "count": 2,
    "revenue": 80.0,
    "by_region": {"EU": 40.0, "US": 40.0},
    "top_customer": "Ada",
})`,
          },
          {
            id: "py-sum-empty",
            label: "Handles empty input cleanly",
            code: `eq(result.build_summary([]), {
    "count": 0,
    "revenue": 0.0,
    "by_region": {},
    "top_customer": None,
})`,
          },
        ],
      },
    ],
  },
];

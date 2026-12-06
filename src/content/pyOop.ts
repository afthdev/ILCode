import type { Lesson } from "./types";

export const pyOopLessons: Lesson[] = [
  {
    slug: "classes",
    module: "py-oop",
    title: "Classes, __init__, and @property",
    summary:
      "Model domain objects with classes, encapsulate state cleanly, and expose computed or validated attributes with @property.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "A **class** bundles data and the methods that operate on it. `__init__` initializes a new instance, and every instance method receives that instance as its first parameter, named `self` by convention.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "A clean class with validation and @property",
        code: `class Temperature:
    def __init__(self, celsius):
        self._celsius = float(celsius)

    @property
    def celsius(self):
        return self._celsius

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

t = Temperature(20)
print(t.celsius, t.fahrenheit)  # 20.0 68.0`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Attributes defined directly on the class body (outside `__init__`) are **shared across every instance**. Always put per-instance lists, dicts, and counters inside `self....` inside `__init__`.",
      },
      {
        kind: "p",
        text: "A leading underscore like `self._balance` signals \"internal attribute — use the public methods or `@property` instead.\"",
      },
    ],
    playground: {
      lang: "py",
      caption: "Create instances and inspect @property values",
      code: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @property
    def area(self):
        return self.width * self.height

box = Rectangle(4, 7)
print("Area:", box.area)`,
    },
    exercises: [
      {
        id: "py-bank-account",
        title: "Build a BankAccount class",
        task: "Write a **BankAccount** class:\n- `__init__(self, owner, balance=0)` stores `owner` and initial `_balance` (raise `ValueError` if `balance < 0`).\n- Read-only `@property def balance(self)` returns the current balance.\n- `deposit(self, amount)` raises `ValueError` if `amount <= 0`, otherwise adds to balance and returns the new balance.\n- `withdraw(self, amount)` raises `ValueError` if `amount <= 0` or `amount > self._balance`, otherwise subtracts and returns the new balance.",
        starter: `class BankAccount:
    def __init__(self, owner, balance=0):
        # validate and store owner and _balance
        pass

    @property
    def balance(self):
        pass

    def deposit(self, amount):
        pass

    def withdraw(self, amount):
        pass
`,
        hints: [
          "Check `if balance < 0: raise ValueError(...)` in `__init__`.",
          "Both `deposit` and `withdraw` should return `self._balance` after updating it.",
          "Remember `withdraw` must raise `ValueError` on `amount <= 0` OR `amount > self._balance`.",
        ],
        solution: `class BankAccount:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("Initial balance cannot be negative")
        self.owner = owner
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("Deposit must be positive")
        self._balance += amount
        return self._balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("Withdrawal must be positive")
        if amount > self._balance:
            raise ValueError("Insufficient funds")
        self._balance -= amount
        return self._balance`,
        exports: ["BankAccount"],
        tests: [
          {
            id: "py-bank-flow",
            label: "Deposits and withdraws accurately",
            code: `acc = result.BankAccount("Ada", 100)
eq(acc.owner, "Ada")
eq(acc.balance, 100)
eq(acc.deposit(50), 150)
eq(acc.withdraw(30), 120)
eq(acc.balance, 120)`,
          },
          {
            id: "py-bank-errors",
            label: "Rejects negative amounts and overdrafts",
            code: `throws(lambda: result.BankAccount("Ada", -1), ValueError)
acc = result.BankAccount("Ada", 20)
throws(lambda: acc.deposit(0), ValueError)
throws(lambda: acc.withdraw(50), ValueError)
eq(acc.balance, 20)`,
          },
        ],
      },
    ],
  },
  {
    slug: "inheritance-and-dunders",
    module: "py-oop",
    title: "Inheritance, super(), and dunder methods",
    summary:
      "Extend base classes with super() and make custom objects work natively with +, ==, len(), and print().",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "Python's double-underscore (**dunder**) methods let your objects participate in built-in syntax: `repr(x)` calls `__repr__`, `a + b` calls `__add__`, `a == b` calls `__eq__`, and `len(x)` calls `__len__`.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Inheritance with super() and readable __repr__",
        code: `class Animal:
    def __init__(self, name):
        self.name = name

    def __repr__(self):
        return f"{type(self).__name__}(name={self.name!r})"

class Dog(Animal):
    def __init__(self, name, breed):
        super().__init__(name)
        self.breed = breed`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "If you only write one string method on a class, write **`__repr__`**. Python falls back to `__repr__` when `str()` or `print()` is called, and it makes debugging lists of objects effortless.",
      },
      {
        kind: "p",
        text: "In `__eq__`, check `isinstance(other, Vector2D)` and return `NotImplemented` otherwise so Python can try `other.__eq__` cleanly.",
      },
    ],
    playground: {
      lang: "py",
      caption: "See custom __repr__ and __len__ in action",
      code: `class Playlist:
    def __init__(self, name, tracks):
        self.name = name
        self.tracks = list(tracks)

    def __len__(self):
        return len(self.tracks)

    def __repr__(self):
        return f"Playlist({self.name!r}, {len(self)} tracks)"

p = Playlist("Focus", ["Track A", "Track B"])
print(p, "length:", len(p))`,
    },
    exercises: [
      {
        id: "py-vector-2d",
        title: "Implement a Vector2D value object",
        task: "Write a **Vector2D(x, y)** class with:\n- `__repr__(self)` returning `f\"Vector2D({self.x}, {self.y})\"`\n- `__eq__(self, other)` comparing `(self.x, self.y) == (other.x, other.y)` when `isinstance(other, Vector2D)` (return `NotImplemented` otherwise)\n- `__add__(self, other)` returning a **new** `Vector2D(self.x + other.x, self.y + other.y)` (or `NotImplemented` if not `Vector2D`)\n- `magnitude(self)` returning `(self.x ** 2 + self.y ** 2) ** 0.5`",
        starter: `class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    # add __repr__, __eq__, __add__, and magnitude
`,
        hints: [
          "Always return a fresh `Vector2D(...)` from `__add__` instead of mutating `self`.",
          "Return `NotImplemented` (not `raise`) when `other` is not a `Vector2D`.",
        ],
        solution: `class Vector2D:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector2D({self.x}, {self.y})"

    def __eq__(self, other):
        if not isinstance(other, Vector2D):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __add__(self, other):
        if not isinstance(other, Vector2D):
            return NotImplemented
        return Vector2D(self.x + other.x, self.y + other.y)

    def magnitude(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5`,
        exports: ["Vector2D"],
        tests: [
          {
            id: "py-vec-ops",
            label: "Supports +, ==, and repr()",
            code: `a = result.Vector2D(1, 2)
b = result.Vector2D(2, 2)
eq(a + b, result.Vector2D(3, 4))
eq(repr(a), "Vector2D(1, 2)")
ok(a != "not a vector")`,
          },
          {
            id: "py-vec-mag",
            label: "Computes Euclidean magnitude",
            code: `eq(result.Vector2D(3, 4).magnitude(), 5.0)`,
          },
        ],
      },
    ],
  },
  {
    slug: "dataclasses",
    module: "py-oop",
    title: "Dataclasses: modern data models",
    summary:
      "Generate __init__, __repr__, and __eq__ automatically with @dataclass, frozen value objects, and field(default_factory=...).",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "When a class mainly holds structured data, writing `__init__`, `__repr__`, and `__eq__` by hand is pure noise. The standard library's `@dataclass` decorator generates all of them from type-annotated fields.",
      },
      {
        kind: "code",
        lang: "py",
        caption: "Clean data models with @dataclass",
        code: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class Point:
    x: float
    y: float

@dataclass
class Cart:
    owner: str
    items: list[str] = field(default_factory=list)`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Just like function default arguments, mutable defaults on a dataclass must use **`field(default_factory=list)`** — Python raises a `ValueError` if you write `items: list = []`.",
      },
    ],
    playground: {
      lang: "py",
      caption: "Try frozen dataclasses and default_factory",
      code: `from dataclasses import dataclass, field

@dataclass
class Course:
    title: str
    lessons: list = field(default_factory=list)

    def add_lesson(self, name):
        self.lessons.append(name)

py = Course("Python")
py.add_lesson("Variables")
print(py)`,
    },
    exercises: [
      {
        id: "py-task-dataclass",
        title: "Model a Task with @dataclass",
        task: "Create a `@dataclass` named **Task** with fields:\n- `title: str`\n- `done: bool = False`\n- `tags: list = field(default_factory=list)`\n\nAdd a method `toggle(self)` that flips `self.done` and returns `self.done`, and `has_tag(self, tag)` that checks case-insensitively whether `tag` is in `self.tags`.",
        starter: `from dataclasses import dataclass, field

@dataclass
class Task:
    # define fields and methods
    pass
`,
        hints: [
          "Import `dataclass` and `field` from `dataclasses`.",
          "`tags: list = field(default_factory=list)` gives each `Task` its own list.",
          "In `has_tag`, compare `tag.lower()` against `[t.lower() for t in self.tags]` (or `any(...)`).",
        ],
        solution: `from dataclasses import dataclass, field

@dataclass
class Task:
    title: str
    done: bool = False
    tags: list = field(default_factory=list)

    def toggle(self):
        self.done = not self.done
        return self.done

    def has_tag(self, tag):
        target = tag.lower()
        return any(t.lower() == target for t in self.tags)`,
        exports: ["Task"],
        tests: [
          {
            id: "py-dc-defaults",
            label: "Uses independent default tags lists",
            code: `t1 = result.Task("Write tests")
t2 = result.Task("Ship code")
t1.tags.append("qa")
eq(t1.done, False)
eq(t2.tags, [])`,
          },
          {
            id: "py-dc-methods",
            label: "Toggles done and checks tags case-insensitively",
            code: `t = result.Task("Deploy", tags=["Backend", "CI"])
eq(t.toggle(), True)
eq(t.toggle(), False)
eq(t.has_tag("backend"), True)
eq(t.has_tag("frontend"), False)`,
          },
        ],
      },
    ],
  },
];

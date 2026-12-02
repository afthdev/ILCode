import type { Lesson } from "./types";

export const advancedLessons: Lesson[] = [
  {
    slug: "closures",
    module: "advanced",
    title: "Closures: functions that remember",
    summary:
      "A function keeps access to the scope where it was created — that is the whole idea, and it is powerful.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "Every time a function runs, it gets a fresh scope. A **closure** is a function that keeps a reference to that scope after the outer function has returned. The variables stay alive because something still points at them.",
      },
      {
        kind: "code",
        caption: "A counter factory",
        code: `function makeCounter() {
  let count = 0;

  return function () {
    count += 1;
    return count;
  };
}

const next = makeCounter();
next(); // 1
next(); // 2

const other = makeCounter();
other(); // 1 — its own count, not shared`,
      },
      {
        kind: "p",
        text: "That `count` is private. Nothing outside `makeCounter` can read or set it — only the returned function can. This is how you build state without classes or globals.",
      },
      {
        kind: "h",
        text: "Three everyday uses",
      },
      {
        kind: "list",
        items: [
          "**Private state** — the counter above, or a cache nobody else can touch.",
          "**Factories** — `const double = multiplyBy(2)` produces a specialised function.",
          "**Run once / memoise** — wrap a function so it only does the expensive work the first time.",
        ],
      },
      {
        kind: "code",
        caption: "Only once",
        code: `function once(fn) {
  let done = false;
  let value;

  return function (...args) {
    if (!done) {
      value = fn(...args);
      done = true;
    }
    return value;
  };
}`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "The classic loop trap: `var` is function-scoped, so callbacks created in a loop all see the final value. Use `let`, which is block-scoped and creates a fresh binding per iteration.",
      },
    ],
    playground: {
      caption: "Two counters, two states",
      code: `function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const a = makeCounter();
const b = makeCounter();

console.log(a(), a(), a());
console.log(b());`,
    },
    exercises: [
      {
        id: "closures-counter",
        title: "Build a counter factory",
        task: "Write **makeCounter()** that returns a function. Each call of that returned function returns `1`, then `2`, then `3`, and so on. Two counters created from two calls must not share state.",
        starter: `function makeCounter() {
  // your code
}
`,
        hints: [
          "Declare `let count = 0;` inside `makeCounter` but outside the returned function.",
          "The returned function increments `count` and returns it.",
          "Return the inner function — do not call it.",
        ],
        solution: `function makeCounter() {
  let count = 0;

  return function () {
    count += 1;
    return count;
  };
}`,
        exports: ["makeCounter"],
        tests: [
          {
            id: "counter-sequence",
            label: "Counts 1, 2, 3",
            code: `const next = result.makeCounter();
eq(next(), 1);
eq(next(), 2);
eq(next(), 3);`,
          },
          {
            id: "counter-independent",
            label: "Two counters keep separate state",
            code: `const a = result.makeCounter();
const b = result.makeCounter();
a();
a();
eq(b(), 1, "the second counter should start at 1");`,
          },
          {
            id: "counter-returns-function",
            label: "Returns a function",
            code: `eq(typeof result.makeCounter(), "function");`,
          },
        ],
      },
      {
        id: "closures-once",
        title: "Run a function only once",
        task: "Write **once(fn)** that returns a new function. The first call runs `fn` and returns its result. Every later call returns that same first result **without** running `fn` again.",
        starter: `function once(fn) {
  // your code
}
`,
        hints: [
          "You need two variables in the closure: a flag and the stored result.",
          "Inside the wrapper: if the flag is false, run `fn`, store the result, set the flag.",
          "Return the stored value on every call, not only the first.",
        ],
        solution: `function once(fn) {
  let done = false;
  let saved;

  return function (...args) {
    if (!done) {
      saved = fn(...args);
      done = true;
    }
    return saved;
  };
}`,
        exports: ["once"],
        tests: [
          {
            id: "once-first",
            label: "Returns the first result",
            code: `let calls = 0;
const run = result.once((n) => {
  calls += 1;
  return n * 2;
});
eq(run(3), 6);`,
          },
          {
            id: "once-cached",
            label: "Later calls reuse the first result",
            code: `let calls = 0;
const run = result.once((n) => {
  calls += 1;
  return n * 2;
});
run(3);
eq(run(100), 6, "the second call should return the first result");`,
          },
          {
            id: "once-ran-once",
            label: "The wrapped function runs exactly once",
            code: `let calls = 0;
const run = result.once(() => {
  calls += 1;
  return "done";
});
run();
run();
run();
eq(calls, 1);`,
          },
        ],
      },
    ],
  },
  {
    slug: "classes",
    module: "advanced",
    title: "Classes: blueprints for objects",
    summary:
      "Constructors, methods, getters, inheritance with extends, and truly private fields.",
    minutes: 12,
    blocks: [
      {
        kind: "p",
        text: "A class bundles data and the functions that work on it. `new` creates an instance, and the `constructor` sets it up. Methods live on the prototype, so all instances share them.",
      },
      {
        kind: "code",
        caption: "A class with a getter",
        code: `class Cart {
  constructor(owner) {
    this.owner = owner;
    this.items = [];
  }

  add(item) {
    this.items.push(item);
    return this.items.length;
  }

  get total() {
    return this.items.length;
  }

  static empty() {
    return new Cart("guest");
  }
}

const cart = new Cart("Ada");
cart.add("pen");
cart.total;          // 1  — no parentheses, it is a getter
Cart.empty().owner;  // "guest"`,
      },
      {
        kind: "p",
        text: "`extends` builds on another class. Call `super(...)` before using `this` in the child constructor.",
      },
      {
        kind: "code",
        caption: "Inheritance",
        code: `class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return \`\${this.name} makes a sound\`;
  }
}

class Dog extends Animal {
  speak() {
    return \`\${this.name} barks\`;
  }
}

new Dog("Rex").speak(); // "Rex barks"
new Dog("Rex") instanceof Animal; // true`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Prefix a field with `#` and it becomes private: `#items = []`. Reading it from outside is a syntax error, not just a convention. That is the modern replacement for the `_underscore` hint.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "Do not reach for a class by default. A plain object literal and a few functions is often enough. Classes pay off when you need many instances with real behaviour and state.",
      },
    ],
    playground: {
      caption: "Inheritance in action",
      code: `class Animal {
  constructor(name) {
    this.name = name;
  }

  speak() {
    return \`\${this.name} makes a sound\`;
  }
}

class Dog extends Animal {
  speak() {
    return \`\${this.name} barks\`;
  }
}

console.log(new Animal("Bird").speak());
console.log(new Dog("Rex").speak());
console.log(new Dog("Rex") instanceof Animal);`,
    },
    exercises: [
      {
        id: "classes-stack",
        title: "Write a Stack class",
        task: "Build a **Stack** class with:\n- `push(value)` — add to the top\n- `pop()` — remove and return the top value; throw an `Error` with the message `Stack is empty` when there is nothing to pop\n- `peek()` — return the top value without removing it (`undefined` when empty)\n- `get size()` — the current number of items\n\nKeep the storage private.",
        starter: `class Stack {
  // your code
}
`,
        hints: [
          "Store items in a private field: `#items = [];`",
          "`pop` needs a guard: `if (this.#items.length === 0) throw new Error(\"Stack is empty\");`",
          "`peek` returns `this.#items[this.#items.length - 1]` and the getter returns `this.#items.length`.",
        ],
        solution: `class Stack {
  #items = [];

  push(value) {
    this.#items.push(value);
  }

  pop() {
    if (this.#items.length === 0) {
      throw new Error("Stack is empty");
    }
    return this.#items.pop();
  }

  peek() {
    return this.#items[this.#items.length - 1];
  }

  get size() {
    return this.#items.length;
  }
}`,
        exports: ["Stack"],
        tests: [
          {
            id: "stack-order",
            label: "Last in, first out",
            code: `const stack = new result.Stack();
stack.push(1);
stack.push(2);
eq(stack.pop(), 2);
eq(stack.pop(), 1);`,
          },
          {
            id: "stack-size",
            label: "Reports its size",
            code: `const stack = new result.Stack();
stack.push("a");
eq(stack.size, 1);`,
          },
          {
            id: "stack-empty",
            label: "Popping an empty stack throws",
            code: `const stack = new result.Stack();
throws(() => stack.pop(), "popping an empty stack should throw");`,
          },
          {
            id: "stack-peek",
            label: "Peek does not remove",
            code: `const stack = new result.Stack();
stack.push(9);
eq(stack.peek(), 9);
eq(stack.size, 1);`,
          },
        ],
      },
    ],
  },
  {
    slug: "modules",
    module: "advanced",
    title: "Modules: split code into files that know their job",
    summary:
      "Named and default exports, import syntax, and how to keep a codebase navigable.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "A module is a file with its own scope. Nothing leaks out unless you `export` it, and nothing comes in unless you `import` it. That single rule is why modules scale.",
      },
      {
        kind: "code",
        caption: "math.js",
        code: `export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}

export function area(radius) {
  return PI * radius ** 2;
}`,
      },
      {
        kind: "code",
        caption: "main.js",
        code: `import { add, area } from "./math.js";
import * as math from "./math.js";

add(2, 3);        // 5
math.area(2);     // 12.56636`,
      },
      {
        kind: "p",
        text: "There is also a default export: `export default function greet() {}`, imported as `import greet from \"./greet.js\"`. One default per file, any number of named exports. Named exports are usually kinder to readers — the name is the same everywhere.",
      },
      {
        kind: "code",
        caption: "Browser modules need type=\"module\"",
        code: `<script type="module" src="./main.js"></script>

<!-- imports must be relative paths with a file extension -->
<script type="module">
  import { add } from "./math.js";
  console.log(add(1, 2));
</script>`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "The sandbox on this page runs a single script, so imports would fail here. Declare the function directly — in a real project you would add `export` in front of it.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "One concern per module, names that say what they do, and no giant `utils.js`. If two modules import each other, the design is usually asking to be split.",
      },
    ],
    playground: {
      caption: "Two worlds, one screen",
      code: `// Pretend this is math.js
const PI = 3.14159;
const add = (a, b) => a + b;
const area = (radius) => PI * radius ** 2;

// Pretend this is main.js
console.log(add(2, 3));
console.log(area(2).toFixed(2));`,
    },
    exercises: [
      {
        id: "modules-slugify",
        title: "Write a reusable slugify helper",
        task: "Write **slugify(title)** that turns a title into a URL slug:\n1. lowercase it\n2. trim the ends\n3. replace every run of characters that are not `a-z` or `0-9` with a single `-`\n4. remove leading and trailing `-`\n\n`slugify(\"Hello World\")` → `\"hello-world\"`.\n\nIn a real project this would be `export function slugify(title)`. Here, just declare it.",
        starter: `function slugify(title) {
  // your code
}
`,
        hints: [
          "Chain the string methods: `.toLowerCase().trim()`.",
          "`replace(/[^a-z0-9]+/g, \"-\")` turns every run of other characters into one dash.",
          "Finish with `.replace(/^-+|-+$/g, \"\")` to cut the edges.",
        ],
        solution: `function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}`,
        exports: ["slugify"],
        tests: [
          {
            id: "slug-basic",
            label: "Lowercases and joins with dashes",
            code: `eq(result.slugify("Hello World"), "hello-world");`,
          },
          {
            id: "slug-spaces",
            label: "Collapses repeated spaces",
            code: `eq(result.slugify("  My  First  App "), "my-first-app");`,
          },
          {
            id: "slug-symbols",
            label: "Drops punctuation",
            code: `eq(result.slugify("JavaScript & Friends!"), "javascript-friends");`,
          },
          {
            id: "slug-empty",
            label: "Survives a string with nothing usable",
            code: `eq(result.slugify("---"), "");`,
          },
        ],
      },
    ],
  },
  {
    slug: "error-handling",
    module: "advanced",
    title: "Error handling: fail loudly, recover deliberately",
    summary:
      "throw, try, catch, finally, custom errors and the difference between a bug and an expected failure.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "When something cannot continue, `throw` an `Error`. The current function stops and the error travels up the call stack until something catches it — or the program crashes.",
      },
      {
        kind: "code",
        caption: "Throwing and catching",
        code: `function divide(a, b) {
  if (b === 0) throw new Error("Cannot divide by zero");
  return a / b;
}

try {
  divide(1, 0);
} catch (error) {
  console.log(error.message); // "Cannot divide by zero"
} finally {
  console.log("always runs");
}`,
      },
      {
        kind: "p",
        text: "`finally` runs whether or not there was an error — good for cleanup. Catch only what you can handle. A bare `catch {}` that swallows everything hides bugs instead of fixing them.",
      },
      {
        kind: "h",
        text: "Custom error types",
      },
      {
        kind: "code",
        caption: "So callers can tell failures apart",
        code: `class ValidationError extends Error {
  constructor(field) {
    super(\`Invalid field: \${field}\`);
    this.name = "ValidationError";
    this.field = field;
  }
}

try {
  throw new ValidationError("email");
} catch (error) {
  if (error instanceof ValidationError) {
    console.log("fix the " + error.field + " field");
  } else {
    throw error; // not mine, let it bubble
  }
}`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Errors are values. Prefer returning a result object like `{ ok: false, error }` for expected failures (a bad form field), and throwing for programmer mistakes (a missing argument).",
      },
      {
        kind: "note",
        tone: "warn",
        text: "`JSON.parse` throws on invalid text. Any time you parse data you did not create — API responses, localStorage, user input — wrap it in `try` / `catch`.",
      },
    ],
    playground: {
      caption: "Catch, inspect, recover",
      code: `function parseUser(text) {
  try {
    return { ok: true, user: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

console.log(parseUser('{"name":"Ada"}'));
console.log(parseUser("{oops}"));`,
    },
    exercises: [
      {
        id: "errors-safe-parse",
        title: "A parse that never crashes",
        task: "Write **safeParse(text)** that returns:\n- `{ ok: true, value }` when `text` is valid JSON\n- `{ ok: false, error }` when it is not, where `error` is the message string from the thrown error\n\n`safeParse(\"nope\")` must not throw.",
        starter: `function safeParse(text) {
  // your code
}
`,
        hints: [
          "`JSON.parse(text)` throws a SyntaxError on bad input, so wrap it in `try`.",
          "In the `catch` block the thrown error is the parameter: `catch (error)`.",
          "Return `{ ok: false, error: error.message }` — the message property is a string.",
        ],
        solution: `function safeParse(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}`,
        exports: ["safeParse"],
        tests: [
          {
            id: "parse-valid",
            label: "Parses valid JSON",
            code: `const r = result.safeParse('{"a":1}');
eq(r.ok, true);
eq(r.value, { a: 1 });`,
          },
          {
            id: "parse-invalid",
            label: "Reports invalid JSON instead of throwing",
            code: `const r = result.safeParse("nope");
eq(r.ok, false);
eq(typeof r.error, "string");`,
          },
          {
            id: "parse-null",
            label: "Handles the JSON literal null",
            code: `const r = result.safeParse("null");
eq(r.ok, true);
eq(r.value, null);`,
          },
        ],
      },
    ],
  },
];

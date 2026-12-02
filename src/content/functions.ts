import type { Lesson } from "./types";

export const dataLessons: Lesson[] = [
  {
    slug: "functions",
    module: "data",
    title: "Functions: the verbs of your program",
    summary:
      "Declarations, arrow functions, defaults, rest parameters and functions that take functions.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "A function packages a piece of work behind a name. It can take inputs (**parameters**), do something, and hand a value back with **return**. A function without a return statement returns `undefined`.",
      },
      {
        kind: "code",
        caption: "Three ways to write the same function",
        code: `function double(n) {          // declaration, hoisted
  return n * 2;
}

const double2 = function (n) { // expression
  return n * 2;
};

const double3 = (n) => n * 2;  // arrow, shortest form`,
      },
      {
        kind: "h",
        text: "Defaults and rest parameters",
      },
      {
        kind: "code",
        caption: "Optional arguments",
        code: `function greet(name = "friend") {
  return \`Hello, \${name}!\`;
}

greet();          // "Hello, friend!"
greet("Ada");     // "Hello, Ada!"

function sumAll(...numbers) {   // collects every argument
  return numbers.reduce((total, n) => total + n, 0);
}

sumAll(1, 2, 3);  // 6
sumAll();         // 0`,
      },
      {
        kind: "p",
        text: "Functions are values. You can store them in variables, put them in arrays, and pass them to other functions. A function that takes or returns a function is called a **higher-order function** — `map`, `filter` and `reduce` are the ones you will use daily.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "Aim for **pure** functions: same input, same output, no changes outside the function. They are far easier to test — which is exactly what the checks in this course do.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "An arrow function with braces needs an explicit `return`: `(n) => { n * 2 }` returns nothing. Without braces the expression is returned automatically.",
      },
    ],
    playground: {
      caption: "Functions are values",
      code: `function greet(name = "friend") {
  return \`Hello, \${name}!\`;
}

const double = (n) => n * 2;
const sumAll = (...numbers) => numbers.reduce((total, n) => total + n, 0);

console.log(greet());
console.log(greet("Ada"));
console.log(double(21));
console.log(sumAll(1, 2, 3, 4));`,
    },
    exercises: [
      {
        id: "functions-apply-twice",
        title: "Apply a function twice",
        task: "Write **applyTwice(fn, value)** that calls `fn` with `value`, then calls `fn` again with the first result, and returns the final value.\n\n`applyTwice((n) => n + 1, 5)` → `7`.",
        starter: `function applyTwice(fn, value) {
  // your code
}
`,
        hints: [
          "`fn` is a normal value — call it like `fn(value)`.",
          "Store the first call in a variable, then call `fn` on that variable.",
          "The whole body can be `return fn(fn(value));`",
        ],
        solution: `function applyTwice(fn, value) {
  return fn(fn(value));
}`,
        exports: ["applyTwice"],
        tests: [
          {
            id: "twice-add",
            label: "Adds one twice",
            code: `eq(result.applyTwice((n) => n + 1, 5), 7);`,
          },
          {
            id: "twice-multiply",
            label: "Multiplies twice",
            code: `eq(result.applyTwice((n) => n * 3, 2), 18);`,
          },
          {
            id: "twice-string",
            label: "Works with strings too",
            code: `eq(result.applyTwice((s) => s.toUpperCase(), "ab"), "AB");`,
          },
        ],
      },
      {
        id: "functions-sum-all",
        title: "Sum anything you pass",
        task: "Write **sumAll(...numbers)** that returns the total of every argument. With no arguments it returns `0`.\n\n`sumAll(1, 2, 3)` → `6`.",
        starter: `function sumAll(...numbers) {
  // your code
}
`,
        hints: [
          "`...numbers` collects every argument into a real array.",
          "An empty `reduce` needs a starting value: `0`.",
          "`return numbers.reduce((total, n) => total + n, 0);`",
        ],
        solution: `function sumAll(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}`,
        exports: ["sumAll"],
        tests: [
          {
            id: "sum-three",
            label: "Sums three numbers",
            code: `eq(result.sumAll(1, 2, 3), 6);`,
          },
          {
            id: "sum-none",
            label: "No arguments gives 0",
            code: `eq(result.sumAll(), 0);`,
          },
          {
            id: "sum-negative",
            label: "Handles negative numbers",
            code: `eq(result.sumAll(-2, 4), 2);`,
          },
        ],
      },
    ],
  },
  {
    slug: "arrays",
    module: "data",
    title: "Arrays: ordered lists you can trust",
    summary:
      "Indexes, length, push and pop, slice vs splice, spread and destructuring.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "An array holds values in order. Indexes start at `0`, and `length` is one more than the last index. Arrays can hold anything, including other arrays.",
      },
      {
        kind: "code",
        caption: "Reading and changing",
        code: `const fruits = ["apple", "pear", "plum"];

fruits[0];        // "apple"
fruits.length;    // 3
fruits[3];        // undefined

fruits.push("fig");     // add to the end, returns new length
fruits.pop();           // remove from the end, returns the item
fruits.unshift("kiwi"); // add to the start
fruits.shift();         // remove from the start

fruits.includes("pear"); // true
fruits.indexOf("plum");  // 2`,
      },
      {
        kind: "h",
        text: "Copying instead of changing",
      },
      {
        kind: "p",
        text: "`push`, `pop`, `shift`, `unshift`, `splice` and `sort` **mutate** the array. `slice`, `concat`, `map` and `filter` return a new one. Mutating shared data causes bugs that are hard to find, so prefer the copying methods.",
      },
      {
        kind: "code",
        caption: "slice, spread and destructuring",
        code: `const numbers = [1, 2, 3, 4, 5];

numbers.slice(1, 3);  // [2, 3]  (end not included)
numbers.slice(-2);    // [4, 5]  (from the end)
numbers.slice();      // a copy

const copy = [...numbers];       // spread: shallow copy
const [first, second, ...rest] = numbers;
// first = 1, second = 2, rest = [3, 4, 5]

const merged = [...numbers, 6];  // [1, 2, 3, 4, 5, 6]`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`splice(start, deleteCount)` changes the original array and returns the removed items. `slice` never changes anything. One letter, very different behaviour.",
      },
    ],
    playground: {
      caption: "Mutating vs copying",
      code: `const fruits = ["apple", "pear", "plum"];

fruits.push("fig");
console.log(fruits.length);
console.log(fruits[0]);
console.log(fruits.slice(-2));

const [first, ...rest] = fruits;
console.log(first, rest);`,
    },
    exercises: [
      {
        id: "arrays-last-n",
        title: "Take the last N items",
        task: "Write **lastN(items, n)** that returns a **new array** with the last `n` items. If `n` is larger than the array, return the whole array. If `n` is 0 or less, return an empty array. The original array must not change.\n\n`lastN([1, 2, 3, 4], 2)` → `[3, 4]`.",
        starter: `function lastN(items, n) {
  // your code
}
`,
        hints: [
          "`slice(start)` copies from `start` to the end without mutating.",
          "The start index is `items.length - n`, but it must never go below 0.",
          "`return items.slice(Math.max(items.length - n, 0));`",
        ],
        solution: `function lastN(items, n) {
  return items.slice(Math.max(items.length - n, 0));
}`,
        exports: ["lastN"],
        tests: [
          {
            id: "last-two",
            label: "Returns the last two items",
            code: `eq(result.lastN([1, 2, 3, 4], 2), [3, 4]);`,
          },
          {
            id: "last-oversized",
            label: "Asking for more than it has returns everything",
            code: `eq(result.lastN([1, 2, 3], 10), [1, 2, 3]);`,
          },
          {
            id: "last-immutable",
            label: "Does not mutate the original array",
            code: `const source = [1, 2, 3, 4];
result.lastN(source, 2);
eq(source, [1, 2, 3, 4], "the original array was changed");`,
          },
          {
            id: "last-zero",
            label: "n = 0 returns an empty array",
            code: `eq(result.lastN([1, 2, 3], 0), []);`,
          },
        ],
      },
    ],
  },
  {
    slug: "objects",
    module: "data",
    title: "Objects: grouped, named data",
    summary:
      "Properties, bracket access, methods, destructuring, spread and the three object static helpers.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "An object groups named values. Keys are strings (quotes optional when the name is a valid identifier), and a value can be anything — including a function, which then becomes a method.",
      },
      {
        kind: "code",
        caption: "Creating and reading",
        code: `const user = {
  name: "Ada",
  role: "engineer",
  city: "London",
};

user.name;        // "Ada"
user["role"];     // "engineer" — bracket access for dynamic keys
const key = "city";
user[key];        // "London"

user.age = 36;    // add a property
delete user.age;  // remove one`,
      },
      {
        kind: "code",
        caption: "Methods and this",
        code: `const cart = {
  items: ["pen", "notebook"],
  describe() {
    return \`\${this.items.length} items in the cart\`;
  },
};

cart.describe(); // "2 items in the cart"`,
      },
      {
        kind: "h",
        text: "Destructuring and spread",
      },
      {
        kind: "code",
        caption: "Pull out what you need",
        code: `const user = { name: "Ada", role: "engineer", city: "London" };

const { name, city } = user;
const { role: job } = user;              // rename
const { country = "unknown" } = user;    // default

const updated = { ...user, role: "lead" }; // copy + override
const { city: _city, ...rest } = user;      // copy without one key`,
      },
      {
        kind: "code",
        caption: "Listing an object",
        code: `Object.keys(user);    // ["name", "role", "city"]
Object.values(user);  // ["Ada", "engineer", "London"]
Object.entries(user); // [["name", "Ada"], ["role", "engineer"], ...]

const pairs = Object.entries({ a: 1, b: 2 });
const back = Object.fromEntries(pairs); // { a: 1, b: 2 }`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "The order of `Object.keys` follows insertion order for normal string keys, but do not rely on it for logic. Sort explicitly when order matters.",
      },
    ],
    playground: {
      caption: "Copy, rename, list",
      code: `const user = { name: "Ada", role: "engineer", city: "London" };

const { name, city: home = "unknown" } = user;
const updated = { ...user, role: "lead" };

console.log(name, home);
console.log(updated);
console.log(Object.keys(user));
console.log(Object.entries(updated));`,
    },
    exercises: [
      {
        id: "objects-pick",
        title: "Pick only the keys you need",
        task: "Write **pick(source, keys)** that returns a **new object** containing only the keys from `keys` that exist on `source`. Ignore missing keys and never mutate `source`.\n\n`pick({ a: 1, b: 2 }, [\"a\"])` → `{ a: 1 }`.",
        starter: `function pick(source, keys) {
  // your code
}
`,
        hints: [
          "Start with an empty object and copy the keys you want into it.",
          "`key in source` is true only for keys that exist.",
          "`for (const key of keys) { if (key in source) out[key] = source[key]; }`",
        ],
        solution: `function pick(source, keys) {
  const out = {};
  for (const key of keys) {
    if (key in source) out[key] = source[key];
  }
  return out;
}`,
        exports: ["pick"],
        tests: [
          {
            id: "pick-two",
            label: "Keeps the requested keys",
            code: `eq(result.pick({ a: 1, b: 2, c: 3 }, ["a", "c"]), { a: 1, c: 3 });`,
          },
          {
            id: "pick-missing",
            label: "Ignores keys that do not exist",
            code: `eq(result.pick({ a: 1 }, ["a", "z"]), { a: 1 });`,
          },
          {
            id: "pick-single",
            label: "Works with a single key",
            code: `eq(result.pick({ name: "Ada", age: 36 }, ["age"]), { age: 36 });`,
          },
          {
            id: "pick-immutable",
            label: "Does not mutate the source",
            code: `const source = { a: 1, b: 2 };
result.pick(source, ["a"]);
eq(source, { a: 1, b: 2 }, "the source object was changed");`,
          },
        ],
      },
    ],
  },
  {
    slug: "array-methods",
    module: "data",
    title: "Array methods: map, filter, reduce and friends",
    summary:
      "Stop writing loops by hand. Transform, select and collapse arrays with intent.",
    minutes: 12,
    blocks: [
      {
        kind: "p",
        text: "These methods take a callback and run it for each item. Learn them and half your loops disappear.",
      },
      {
        kind: "code",
        caption: "The core three",
        code: `const nums = [1, 2, 3, 4];

nums.map((n) => n * 2);       // [2, 4, 6, 8]  transform each item
nums.filter((n) => n % 2 === 0); // [2, 4]     keep matching items
nums.reduce((sum, n) => sum + n, 0); // 10     collapse to one value`,
      },
      {
        kind: "code",
        caption: "Finding, testing, sorting",
        code: `const people = [
  { name: "Ada", age: 36 },
  { name: "Alan", age: 41 },
  { name: "Grace", age: 85 },
];

people.find((p) => p.age > 40);   // { name: "Alan", ... } (first match)
people.findIndex((p) => p.age > 40); // 1
people.some((p) => p.age > 80);   // true  (at least one)
people.every((p) => p.age > 18);  // true  (all)

const names = people.map((p) => p.name);
names.sort();                     // ["Ada", "Alan", "Grace"]

const byAge = [...people].sort((a, b) => a.age - b.age); // copy first!`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`sort` mutates the array and compares strings by default — so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Always pass a comparator, and copy first if the original must survive.",
      },
      {
        kind: "p",
        text: "Methods chain because each returns a new array. A read-only chain like `filter` then `map` is often clearer than one clever `reduce`.",
      },
      {
        kind: "code",
        caption: "Chaining",
        code: `const orders = [
  { item: "keyboard", price: 80, qty: 2 },
  { item: "mouse", price: 25, qty: 1 },
  { item: "monitor", price: 300, qty: 1 },
];

const total = orders.reduce((sum, o) => sum + o.price * o.qty, 0);
const bigItems = orders.filter((o) => o.price > 50).map((o) => o.item);
// total = 485, bigItems = ["keyboard", "monitor"]`,
      },
    ],
    playground: {
      caption: "The same data, four ways",
      code: `const orders = [
  { item: "keyboard", price: 80, qty: 2 },
  { item: "mouse", price: 25, qty: 1 },
  { item: "monitor", price: 300, qty: 1 },
];

const total = orders.reduce((sum, o) => sum + o.price * o.qty, 0);
const bigItems = orders.filter((o) => o.price > 50).map((o) => o.item);
const anyCheap = orders.some((o) => o.price < 30);

console.log(total);
console.log(bigItems);
console.log(anyCheap);`,
    },
    exercises: [
      {
        id: "array-methods-report",
        title: "Summarise a list of orders",
        task: "Write **report(orders)** that returns an object with three properties:\n- `count` — how many orders there are\n- `revenue` — the total of `price * qty` across all orders\n- `top` — the `item` name with the highest `price * qty`, or `null` when there are no orders (first wins on a tie)\n\nUse `reduce` at least once.",
        starter: `function report(orders) {
  // your code
}
`,
        hints: [
          "`reduce` with a starting value of `0` is the natural fit for revenue.",
          "Keep a `best` variable while looping for the top item: compare `price * qty`.",
          "Start `top` as `null` and replace it whenever an order beats the current best.",
        ],
        solution: `function report(orders) {
  const revenue = orders.reduce((sum, o) => sum + o.price * o.qty, 0);

  let top = null;
  let best = 0;
  for (const order of orders) {
    const value = order.price * order.qty;
    if (top === null || value > best) {
      top = order.item;
      best = value;
    }
  }

  return { count: orders.length, revenue, top };
}`,
        exports: ["report"],
        tests: [
          {
            id: "report-count",
            label: "Counts the orders",
            code: `const r = result.report([{ item: "a", price: 10, qty: 2 }, { item: "b", price: 5, qty: 3 }]);
eq(r.count, 2);`,
          },
          {
            id: "report-revenue",
            label: "Adds up price * qty",
            code: `const r = result.report([{ item: "a", price: 10, qty: 2 }, { item: "b", price: 5, qty: 3 }]);
eq(r.revenue, 35);`,
          },
          {
            id: "report-top",
            label: "Finds the most valuable item",
            code: `const r = result.report([{ item: "a", price: 10, qty: 2 }, { item: "b", price: 5, qty: 3 }]);
eq(r.top, "a");`,
          },
          {
            id: "report-empty",
            label: "Handles an empty list",
            code: `const r = result.report([]);
eq(r.count, 0);
eq(r.revenue, 0);
eq(r.top, null);`,
          },
        ],
      },
    ],
  },
];

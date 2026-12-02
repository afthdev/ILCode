import type { Lesson } from "./types";

export const basicsLessons: Lesson[] = [
  {
    slug: "variables",
    module: "basics",
    title: "Variables: let, const, and the values you keep",
    summary:
      "Store a value under a name, choose between let and const, and print something useful.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "A variable is a name that points at a value. You create one with **let** when the value will change, and **const** when it will not. Prefer **const** by default — it makes your intent obvious and stops accidental reassignment.",
      },
      {
        kind: "code",
        caption: "Declaring and reading variables",
        code: `const name = "Ada";
let score = 0;

score = score + 10;
console.log(name);   // "Ada"
console.log(score);  // 10`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "**const** locks the binding, not the contents. A const object can still gain and lose properties. Declare arrays and objects with **const** unless you plan to replace them entirely.",
      },
      {
        kind: "p",
        text: "Names are case-sensitive. Use **camelCase** for variables and functions, `UPPER_SNAKE_CASE` for values that never change, and make names describe what they hold. `totalPrice` beats `x`.",
      },
      {
        kind: "h",
        text: "Putting values inside strings",
      },
      {
        kind: "p",
        text: "Template literals use backticks and `${...}` to drop any expression into a string. They read far better than gluing strings together with `+`.",
      },
      {
        kind: "code",
        caption: "Two ways to build the same sentence",
        code: `const user = "Grace";
const score = 42;

console.log("Hi " + user + ", you scored " + score + ".");
console.log(\`Hi \${user}, you scored \${score}.\`);`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Using a variable before its declaration is an error for **let** and **const** (the temporal dead zone). Declare first, use second.",
      },
    ],
    playground: {
      caption: "Edit the values and run it",
      code: `const name = "Ada";
const year = 2025;
let streak = 0;

streak = streak + 1;

console.log("Hello, " + name + "!");
console.log(\`Hello, \${name}! It is \${year} and your streak is \${streak}.\`);`,
    },
    exercises: [
      {
        id: "variables-greeting",
        title: "Build a greeting",
        task: "Write a function **makeGreeting(name)** that returns the string `Hello, <name>!` — for example `makeGreeting(\"Ada\")` returns `\"Hello, Ada!\"`. Use a template literal.",
        starter: `function makeGreeting(name) {
  // return the greeting here
}
`,
        hints: [
          "A template literal is wrapped in backticks instead of quotes.",
          "Anything inside `${...}` is evaluated and inserted into the string.",
          "The body is one line: return the template literal, no `+` needed.",
        ],
        solution: `function makeGreeting(name) {
  return \`Hello, \${name}!\`;
}`,
        exports: ["makeGreeting"],
        tests: [
          {
            id: "greeting-ada",
            label: "Greets Ada by name",
            code: `eq(result.makeGreeting("Ada"), "Hello, Ada!");`,
          },
          {
            id: "greeting-grace",
            label: "Works for any name",
            code: `eq(result.makeGreeting("Grace"), "Hello, Grace!");`,
          },
          {
            id: "greeting-string",
            label: "Returns a string",
            code: `eq(typeof result.makeGreeting("Sam"), "string");`,
          },
        ],
      },
    ],
  },
  {
    slug: "data-types",
    module: "basics",
    title: "Data types and the typeof operator",
    summary:
      "Strings, numbers, booleans, null and undefined — plus why typeof null is a lie.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "JavaScript has seven **primitive** types: string, number, boolean, null, undefined, symbol and bigint. Everything else — objects, arrays, functions, dates — is an object at heart.",
      },
      {
        kind: "list",
        items: [
          "**string** — text: `'hello'`, `\"hello\"`, `` `hello` ``",
          "**number** — one type for integers and decimals: `42`, `-1.5`, `NaN`, `Infinity`",
          "**boolean** — `true` or `false`",
          "**null** — an intentional empty value you set yourself",
          "**undefined** — the value of something that was never set",
        ],
      },
      {
        kind: "code",
        caption: "typeof mostly tells the truth",
        code: `typeof 42;          // "number"
typeof "42";        // "string"
typeof true;        // "boolean"
typeof undefined;   // "undefined"
typeof null;        // "object"  <- famous bug, keep it in mind
typeof [];          // "object"  <- arrays are objects
Array.isArray([]);  // true`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`typeof null` returns `\"object\"`. Always test `value === null` before checking for objects. Use `Array.isArray(value)` to detect arrays.",
      },
      {
        kind: "h",
        text: "Coercion: when types get mixed",
      },
      {
        kind: "p",
        text: "JavaScript converts values when an operator expects a different type. `\"5\" * 2` is `10`, but `\"5\" + 2` is `\"52\"` because `+` also means concatenate. This is why strict equality `===` matters — it compares without converting.",
      },
      {
        kind: "code",
        caption: "Convert on purpose with Number, String and Boolean",
        code: `Number("12");    // 12
Number("12px");  // NaN
String(12);      // "12"
Boolean("");     // false
Boolean("hi");   // true
Number.isNaN(Number("12px")); // true`,
      },
    ],
    playground: {
      caption: "Ask JavaScript what type things are",
      code: `console.log(typeof 42);
console.log(typeof "42");
console.log(typeof true);
console.log(typeof undefined);
console.log(typeof null);       // "object" — the classic quirk
console.log(Array.isArray([])); // true`,
    },
    exercises: [
      {
        id: "types-describe",
        title: "Describe any value",
        task: "Write **describeValue(value)** that returns:\n- `\"null\"` when the value is `null`\n- `\"array\"` when it is an array\n- otherwise the result of `typeof value`\n\nSo `describeValue([])` is `\"array\"`, `describeValue(null)` is `\"null\"`, and `describeValue(7)` is `\"number\"`.",
        starter: `function describeValue(value) {
  // your code
}
`,
        hints: [
          "Use `Array.isArray(value)` — it is the reliable array check.",
          "`typeof null` is `\"object\"`, so the null check must come first.",
          "Return early: `if (value === null) return \"null\";` then handle arrays, then `return typeof value;`",
        ],
        solution: `function describeValue(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}`,
        exports: ["describeValue"],
        tests: [
          {
            id: "describe-null",
            label: "null is reported as null",
            code: `eq(result.describeValue(null), "null");`,
          },
          {
            id: "describe-array",
            label: "arrays are reported as array",
            code: `eq(result.describeValue([1, 2, 3]), "array");`,
          },
          {
            id: "describe-number",
            label: "numbers use typeof",
            code: `eq(result.describeValue(7), "number");`,
          },
          {
            id: "describe-string",
            label: "strings use typeof",
            code: `eq(result.describeValue("hi"), "string");`,
          },
        ],
      },
    ],
  },
  {
    slug: "operators",
    module: "basics",
    title: "Operators: math, comparison and logic",
    summary:
      "Arithmetic, strict equality, && and ||, and the nullish coalescing operator that saves defaults.",
    minutes: 9,
    blocks: [
      {
        kind: "p",
        text: "Arithmetic works the way you expect, with two additions: `%` gives the remainder and `**` raises to a power.",
      },
      {
        kind: "code",
        caption: "Arithmetic",
        code: `7 + 2;   // 9
7 - 2;   // 5
7 * 2;   // 14
7 / 2;   // 3.5
7 % 2;   // 1  (remainder)
7 ** 2;  // 49 (power)`,
      },
      {
        kind: "h",
        text: "Equality: always use ===",
      },
      {
        kind: "p",
        text: "`==` converts types before comparing, so `1 == \"1\"` is true and `\"\" == 0` is true. `===` compares value and type. In every codebase you touch, use `===` and `!==`.",
      },
      {
        kind: "code",
        caption: "Comparison",
        code: `1 == "1";   // true  (avoid)
1 === "1";  // false (use this)
2 > 1;      // true
2 >= 2;     // true
"abc" === "abc"; // true`,
      },
      {
        kind: "h",
        text: "Logic and defaults",
      },
      {
        kind: "p",
        text: "`&&` returns the first falsy value, `||` the first truthy one. That makes `||` handy for defaults — but it also replaces `0` and `\"\"`. Use `??` when only `null` and `undefined` should trigger the fallback.",
      },
      {
        kind: "code",
        caption: "Three ways to say \"or\"",
        code: `const a = 0;

a || "fallback";  // "fallback"  (0 is falsy)
a ?? "fallback";  // 0           (only null/undefined fall back)
a > 5 && "big";   // false

const label = a > 5 ? "big" : "small"; // ternary`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Comparison and logical operators return values, not just true or false. `isReady && start()` is a compact \"if\".",
      },
    ],
    playground: {
      caption: "Run it, then break it on purpose",
      code: `console.log(7 + 2, 7 - 2, 7 * 2, 7 / 2, 7 % 2, 7 ** 2);
console.log(1 == "1");   // true, coercion
console.log(1 === "1");  // false, different types
console.log(0 || "fallback");
console.log(0 ?? "fallback");`,
    },
    exercises: [
      {
        id: "operators-can-vote",
        title: "Who can vote?",
        task: "Write **canVote(age, isCitizen)** that returns `true` only when the person is **18 or older** and **is a citizen**. It always returns a boolean.\n\n`canVote(18, true)` → `true`; `canVote(17, true)` → `false`; `canVote(30, false)` → `false`.",
        starter: `function canVote(age, isCitizen) {
  // your code
}
`,
        hints: [
          "Both conditions have to hold, so join them with `&&`.",
          "`>=` includes the boundary: `age >= 18` is true for 18.",
          "`return age >= 18 && isCitizen;` already returns a boolean.",
        ],
        solution: `function canVote(age, isCitizen) {
  return age >= 18 && isCitizen;
}`,
        exports: ["canVote"],
        tests: [
          {
            id: "vote-18",
            label: "18-year-old citizen can vote",
            code: `eq(result.canVote(18, true), true);`,
          },
          {
            id: "vote-17",
            label: "17-year-old cannot vote",
            code: `eq(result.canVote(17, true), false);`,
          },
          {
            id: "vote-noncitizen",
            label: "Non-citizen cannot vote",
            code: `eq(result.canVote(30, false), false);`,
          },
          {
            id: "vote-boolean",
            label: "Always returns a boolean",
            code: `eq(typeof result.canVote(40, true), "boolean");`,
          },
        ],
      },
    ],
  },
  {
    slug: "conditionals",
    module: "basics",
    title: "Conditionals: if, else and switch",
    summary:
      "Pick a path through your code with if, else if, else — and know when a switch reads better.",
    minutes: 8,
    blocks: [
      {
        kind: "p",
        text: "An `if` runs a block when its condition is truthy. `else if` is checked only when everything above failed, and `else` catches the rest. Order the checks from most specific to most general.",
      },
      {
        kind: "code",
        caption: "A chain of checks",
        code: `const score = 82;

if (score >= 90) {
  console.log("A");
} else if (score >= 80) {
  console.log("B");
} else if (score >= 70) {
  console.log("C");
} else {
  console.log("Keep going");
}`,
      },
      {
        kind: "p",
        text: "Braces are optional for a single statement. Use them anyway — the cost of two characters is lower than the cost of a confusing bug.",
      },
      {
        kind: "h",
        text: "Truthy and falsy",
      },
      {
        kind: "p",
        text: "These six values are falsy: `false`, `0`, `-0`, `\"\"`, `null`, `undefined`, `NaN`. Everything else is truthy — including `\"0\"`, `[]` and `{}`.",
      },
      {
        kind: "code",
        caption: "switch compares with ===",
        code: `const day = "sat";

switch (day) {
  case "sat":
  case "sun":
    console.log("Weekend");
    break;
  default:
    console.log("Weekday");
}`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Forget `break` and a `case` falls through into the next one. Fallthrough is occasionally useful (as above), but usually it is a bug.",
      },
    ],
    playground: {
      caption: "Change the score",
      code: `const score = 82;

if (score >= 90) {
  console.log("A");
} else if (score >= 80) {
  console.log("B");
} else if (score >= 70) {
  console.log("C");
} else {
  console.log("Keep going");
}`,
    },
    exercises: [
      {
        id: "conditionals-grade",
        title: "Turn a score into a grade",
        task: "Write **grade(score)** that returns:\n- `\"A\"` for 90 and above\n- `\"B\"` for 80–89\n- `\"C\"` for 70–79\n- `\"D\"` for 60–69\n- `\"F\"` below 60\n\nCheck the highest boundary first.",
        starter: `function grade(score) {
  // your code
}
`,
        hints: [
          "Start with the hardest condition: `if (score >= 90) return \"A\";`.",
          "After that, any score below 90 reaches the next branch, so `score >= 80` is enough.",
          "Each branch returns immediately, so you never need `else`.",
        ],
        solution: `function grade(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}`,
        exports: ["grade"],
        tests: [
          {
            id: "grade-a",
            label: "95 is an A",
            code: `eq(result.grade(95), "A");`,
          },
          {
            id: "grade-boundary",
            label: "90 is still an A",
            code: `eq(result.grade(90), "A");`,
          },
          {
            id: "grade-b",
            label: "85 is a B",
            code: `eq(result.grade(85), "B");`,
          },
          {
            id: "grade-d",
            label: "60 is a D",
            code: `eq(result.grade(60), "D");`,
          },
          {
            id: "grade-f",
            label: "42 is an F",
            code: `eq(result.grade(42), "F");`,
          },
        ],
      },
    ],
  },
  {
    slug: "loops",
    module: "basics",
    title: "Loops: repeat without repeating yourself",
    summary:
      "for, while, for...of and for...in — and how to build up an array one item at a time.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "A `for` loop is the classic: start a counter, keep going while a condition holds, step the counter each round.",
      },
      {
        kind: "code",
        caption: "Counting up",
        code: `for (let i = 1; i <= 3; i++) {
  console.log(i); // 1, 2, 3
}`,
      },
      {
        kind: "p",
        text: "When you need to walk the values of an array, `for...of` says it directly. `for...in` walks **keys** and is meant for plain objects, not arrays.",
      },
      {
        kind: "code",
        caption: "Three ways to repeat",
        code: `const fruits = ["apple", "pear", "plum"];

for (const fruit of fruits) {
  console.log(fruit); // each value
}

for (const index in fruits) {
  console.log(index); // "0", "1", "2"
}

let countdown = 3;
while (countdown > 0) {
  console.log(countdown);
  countdown = countdown - 1;
}`,
      },
      {
        kind: "p",
        text: "`break` leaves the loop early; `continue` skips to the next round. A very common pattern is an empty array you fill inside the loop.",
      },
      {
        kind: "code",
        caption: "Building a result",
        code: `const doubled = [];
for (const n of [1, 2, 3]) {
  doubled.push(n * 2);
}
console.log(doubled); // [2, 4, 6]`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "If the loop condition never becomes false you get an infinite loop and the page freezes. The sandbox here stops after 7 seconds and tells you.",
      },
    ],
    playground: {
      caption: "FizzBuzz, the classic warm-up",
      code: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
    },
    exercises: [
      {
        id: "loops-fizzbuzz",
        title: "FizzBuzz, collected",
        task: "Write **fizzbuzz(n)** that returns an **array of strings** for the numbers 1 to n:\n- multiples of 3 and 5 → `\"FizzBuzz\"`\n- multiples of 3 → `\"Fizz\"`\n- multiples of 5 → `\"Buzz\"`\n- everything else → the number as a string, e.g. `\"7\"`\n\n`fizzbuzz(5)` → `[\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]`. `fizzbuzz(0)` → `[]`.",
        starter: `function fizzbuzz(n) {
  const out = [];
  // loop from 1 to n, push the right string
  return out;
}
`,
        hints: [
          "Check `i % 15 === 0` first — it covers both 3 and 5 at once.",
          "Otherwise check `i % 3 === 0`, then `i % 5 === 0`, then fall back to `String(i)`.",
          "The loop is `for (let i = 1; i <= n; i++)` and each branch pushes one value.",
        ],
        solution: `function fizzbuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push("FizzBuzz");
    else if (i % 3 === 0) out.push("Fizz");
    else if (i % 5 === 0) out.push("Buzz");
    else out.push(String(i));
  }
  return out;
}`,
        exports: ["fizzbuzz"],
        tests: [
          {
            id: "fizz-5",
            label: "fizzbuzz(5) matches the sequence",
            code: `eq(result.fizzbuzz(5), ["1", "2", "Fizz", "4", "Buzz"]);`,
          },
          {
            id: "fizz-15",
            label: "15 is FizzBuzz",
            code: `eq(result.fizzbuzz(15)[14], "FizzBuzz");`,
          },
          {
            id: "fizz-empty",
            label: "fizzbuzz(0) is an empty array",
            code: `eq(result.fizzbuzz(0), []);`,
          },
          {
            id: "fizz-3",
            label: "3 is Fizz",
            code: `eq(result.fizzbuzz(3)[2], "Fizz");`,
          },
        ],
      },
    ],
  },
];

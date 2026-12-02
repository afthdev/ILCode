import type { Lesson } from "./types";

export const asyncLessons: Lesson[] = [
  {
    slug: "promises",
    module: "async",
    title: "Promises: a value that arrives later",
    summary:
      "Pending, fulfilled, rejected — and the three methods that combine several promises at once.",
    minutes: 12,
    blocks: [
      {
        kind: "p",
        text: "A promise is a placeholder for a value that is not ready yet. It starts **pending**, then becomes **fulfilled** with a value or **rejected** with an error. Either way, it only settles once.",
      },
      {
        kind: "code",
        caption: "then, catch, finally",
        code: `const promise = new Promise((resolve, reject) => {
  setTimeout(() => resolve("done"), 100);
});

promise
  .then((value) => console.log(value))   // "done"
  .catch((error) => console.error(error))
  .finally(() => console.log("cleanup"));`,
      },
      {
        kind: "p",
        text: "Each `.then` returns a **new** promise, which is why chains work. Whatever the callback returns becomes the next value. If a callback throws, the chain skips to the nearest `.catch`.",
      },
      {
        kind: "code",
        caption: "Chaining",
        code: `wait(100, 2)
  .then((n) => n * 10)      // 20
  .then((n) => n + 1)       // 21
  .then(console.log)
  .catch(console.error);`,
      },
      {
        kind: "h",
        text: "Combining promises",
      },
      {
        kind: "code",
        caption: "Four ways to wait",
        code: `// all: fail fast, results in order
await Promise.all([a, b, c]);

// allSettled: always resolves, tells you what worked
const results = await Promise.allSettled([a, b, c]);
// [{ status: "fulfilled", value }, { status: "rejected", reason }]

// race: first to settle wins
await Promise.race([slow, fast]);

// any: first to fulfill wins, ignores rejections
await Promise.any([a, b]);`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "A rejection nobody handles produces an unhandled rejection warning. Every promise chain needs a `.catch`, or an `await` inside `try`.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "In this sandbox `fetch` is a local mock, so it answers instantly and works offline. The URLs used in the lessons are `https://api.example.com/...`.",
      },
    ],
    playground: {
      caption: "A promise chain that waits for its own result",
      code: `const names = await fetch("https://api.example.com/users")
  .then((response) => response.json())
  .then((users) => users.map((user) => user.name));

console.log(names);

const settled = await Promise.allSettled([
  fetch("https://api.example.com/users"),
  Promise.reject(new Error("network down")),
]);

console.log(settled.map((r) => r.status)); // ["fulfilled", "rejected"]`,
    },
    exercises: [
      {
        id: "promises-wait",
        title: "Write your own delay",
        task: "Write **wait(ms, value)** that returns a Promise which resolves with `value` after `ms` milliseconds. It must not resolve immediately.\n\n`await wait(10, \"done\")` → `\"done\"`.",
        starter: `function wait(ms, value) {
  // your code
}
`,
        hints: [
          "`new Promise((resolve) => { ... })` creates a pending promise.",
          "Inside the executor, `setTimeout(() => resolve(value), ms)`.",
          "Return the new promise — the constructor call is the return value.",
        ],
        solution: `function wait(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}`,
        exports: ["wait"],
        tests: [
          {
            id: "wait-resolves",
            label: "Resolves with the value",
            code: `eq(await result.wait(10, "done"), "done");`,
          },
          {
            id: "wait-promise",
            label: "Returns a Promise",
            code: `const p = result.wait(5, 42);
eq(typeof p.then, "function", "wait() should return a Promise");
eq(await p, 42);`,
          },
          {
            id: "wait-chain",
            label: "Can be chained with then",
            code: `const seen = [];
const out = await result.wait(5, "x").then((value) => {
  seen.push(value);
  return "y";
});
eq(out, "y");
eq(seen, ["x"]);`,
          },
        ],
      },
      {
        id: "promises-load-users",
        title: "Load names with a chain",
        task: "Write **loadUserNames()** that fetches `https://api.example.com/users`, reads the JSON, and resolves with an array of just the names — using `.then()` chaining, not async/await.\n\nExpected: `[\"Ada\", \"Grace\", \"Alan\"]`.",
        starter: `function loadUserNames() {
  // fetch, then json, then map to names
}
`,
        hints: [
          "`fetch(url)` resolves with a Response; call `.then((r) => r.json())` to get the data.",
          "`response.json()` also returns a promise, so chain another `.then`.",
          "The last `.then` should `return users.map((user) => user.name);`",
        ],
        solution: `function loadUserNames() {
  return fetch("https://api.example.com/users")
    .then((response) => response.json())
    .then((users) => users.map((user) => user.name));
}`,
        exports: ["loadUserNames"],
        tests: [
          {
            id: "users-names",
            label: "Resolves with the names",
            code: `eq(await result.loadUserNames(), ["Ada", "Grace", "Alan"]);`,
          },
          {
            id: "users-promise",
            label: "Returns a Promise",
            code: `const p = result.loadUserNames();
eq(typeof p.then, "function");
await p;`,
          },
        ],
      },
    ],
  },
  {
    slug: "async-await",
    module: "async",
    title: "async / await: promises that read like prose",
    summary:
      "Mark a function async, await the value, and catch failures with plain try / catch.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "`async` in front of a function does two things: it always returns a promise, and it unlocks `await` inside. `await` pauses the function until the promise settles — the rest of the page keeps running.",
      },
      {
        kind: "code",
        caption: "The same chain, without the chain",
        code: `async function loadNames() {
  const response = await fetch("https://api.example.com/users");
  const users = await response.json();
  return users.map((user) => user.name);
}

const names = await loadNames();`,
      },
      {
        kind: "p",
        text: "Errors from awaited promises are thrown where you awaited them, so ordinary `try` / `catch` works. No `.catch` needed.",
      },
      {
        kind: "code",
        caption: "Failure is just an exception",
        code: `async function load() {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return await response.json();
  } catch (error) {
    console.error("load failed:", error.message);
    return null;
  }
}`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "`await` inside a loop runs one request at a time. If the requests are independent, start them together with `Promise.all` — three 200 ms requests take 600 ms sequentially and 200 ms in parallel.",
      },
      {
        kind: "code",
        caption: "Sequential vs parallel",
        code: `// slow: one after another
for (const id of ids) {
  results.push(await load(id));
}

// fast: all at once
const results = await Promise.all(ids.map((id) => load(id)));`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Only `await` what you need. If two calls do not depend on each other, await them together: `const [a, b] = await Promise.all([loadA(), loadB()]);`",
      },
    ],
    playground: {
      caption: "Read a city's weather",
      code: `async function weather(city) {
  const response = await fetch(
    \`https://api.example.com/weather?city=\${city}\`
  );
  if (!response.ok) return "Unknown city";
  const data = await response.json();
  return \`\${data.tempC}°C in \${data.city}\`;
}

console.log(await weather("London"));
console.log(await weather("Oslo"));
console.log(await weather("Paris"));`,
    },
    exercises: [
      {
        id: "async-weather-summary",
        title: "Weather, summarised",
        task: "Write an **async** function **weatherSummary(city)** that:\n1. fetches `https://api.example.com/weather?city=<city>`\n2. returns `\"Unknown city\"` when the response is not ok\n3. otherwise returns a string like `\"12°C in London\"`\n\nUse `await` and a template literal.",
        starter: `async function weatherSummary(city) {
  // your code
}
`,
        hints: [
          "Build the URL from the base and the city, with `+` or a template literal.",
          "`const response = await fetch(url);` then check `if (!response.ok) return \"Unknown city\";`",
          "After `const data = await response.json();` return `data.tempC` and `data.city` inside a template literal, separated by `°C in `.",
        ],
        solution: `async function weatherSummary(city) {
  const response = await fetch(
    \`https://api.example.com/weather?city=\${city}\`
  );
  if (!response.ok) return "Unknown city";

  const data = await response.json();
  return \`\${data.tempC}°C in \${data.city}\`;
}`,
        exports: ["weatherSummary"],
        tests: [
          {
            id: "weather-london",
            label: "Summarises London",
            code: `eq(await result.weatherSummary("London"), "12°C in London");`,
          },
          {
            id: "weather-oslo",
            label: "Summarises Oslo",
            code: `eq(await result.weatherSummary("Oslo"), "-3°C in Oslo");`,
          },
          {
            id: "weather-missing",
            label: "Handles an unknown city",
            code: `eq(await result.weatherSummary("Paris"), "Unknown city");`,
          },
          {
            id: "weather-promise",
            label: "Is really async",
            code: `const p = result.weatherSummary("Tokyo");
eq(typeof p.then, "function", "an async function returns a Promise");
eq(await p, "24°C in Tokyo");`,
          },
        ],
      },
    ],
  },
  {
    slug: "fetch",
    module: "async",
    title: "fetch: talking to an API",
    summary:
      "GET, check response.ok, parse JSON, POST a body, and abort a slow request.",
    minutes: 12,
    blocks: [
      {
        kind: "p",
        text: "`fetch(url)` sends an HTTP request and returns a promise for a `Response`. A response only rejects on network failure — a 404 is a **successful** fetch with `ok: false`. Check it yourself.",
      },
      {
        kind: "code",
        caption: "A GET you can trust",
        code: `async function getTodos() {
  const response = await fetch("https://api.example.com/todos");

  if (!response.ok) {
    throw new Error(\`Request failed: \${response.status}\`);
  }

  const todos = await response.json();
  return todos;
}`,
      },
      {
        kind: "code",
        caption: "POST with JSON",
        code: `await fetch("https://api.example.com/todos", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Learn fetch", done: false }),
});`,
      },
      {
        kind: "p",
        text: "`json()` returns a promise because the body streams in. Await it once. You can also use `response.text()` or `response.status`.",
      },
      {
        kind: "code",
        caption: "Cancelling with AbortController",
        code: `const controller = new AbortController();
setTimeout(() => controller.abort(), 3000);

try {
  const response = await fetch(url, { signal: controller.signal });
} catch (error) {
  if (error.name === "AbortError") console.log("gave up waiting");
}`,
      },
      {
        kind: "note",
        tone: "warn",
        text: "Never put secrets in frontend code. Anything the browser can read, the user can read. API keys that matter belong on a server.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "In this sandbox `fetch` is mocked against a small local database, so the lessons work without a network. The response shape — `ok`, `status`, `json()` — is exactly the real thing.",
      },
    ],
    playground: {
      caption: "Filter what the API sends back",
      code: `const response = await fetch("https://api.example.com/todos");
console.log(response.status, response.ok);

const todos = await response.json();
const open = todos.filter((todo) => !todo.done);

console.log(open.map((todo) => todo.title));`,
    },
    exercises: [
      {
        id: "fetch-open-todos",
        title: "List the open todos",
        task: "Write an **async** function **openTodos()** that fetches `https://api.example.com/todos` and resolves with the **titles** of the todos where `done` is false.\n\nExpected: `[\"Write a loop\", \"Ship the project\"]`.",
        starter: `async function openTodos() {
  // your code
}
`,
        hints: [
          "Await the fetch, then await `response.json()`.",
          "`filter` the array by `!todo.done`, then `map` to `todo.title`.",
          "You can chain them: `todos.filter((t) => !t.done).map((t) => t.title)`.",
        ],
        solution: `async function openTodos() {
  const response = await fetch("https://api.example.com/todos");
  const todos = await response.json();
  return todos
    .filter((todo) => !todo.done)
    .map((todo) => todo.title);
}`,
        exports: ["openTodos"],
        tests: [
          {
            id: "todos-filtered",
            label: "Returns only open titles",
            code: `eq(await result.openTodos(), ["Write a loop", "Ship the project"]);`,
          },
          {
            id: "todos-array",
            label: "Returns an array",
            code: `eq(Array.isArray(await result.openTodos()), true);`,
          },
          {
            id: "todos-promise",
            label: "Returns a Promise",
            code: `const p = result.openTodos();
eq(typeof p.then, "function");
await p;`,
          },
        ],
      },
    ],
  },
];

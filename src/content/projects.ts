import type { Lesson } from "./types";

export const projectLessons: Lesson[] = [
  {
    slug: "project-todo",
    module: "projects",
    title: "Project: To-do list",
    summary:
      "Pure state functions plus a small render step — the pattern behind most real interfaces.",
    minutes: 35,
    blocks: [
      {
        kind: "p",
        text: "A to-do list looks like a UI problem. It is really two problems: keeping the list correct, and drawing it. Separate them and both become easy to test — which is why this project is split into two checkpoints.",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Core** — `addTodo`, `toggleTodo` and `removeTodo` take the current list and return a new one. No DOM, no mutation.",
          "**Render** — turn that array into `<li>` elements inside `<ul id=\"list\">`.",
          "In a real page you would also save the array with `localStorage.setItem(\"todos\", JSON.stringify(todos))` and load it back on start.",
        ],
      },
      {
        kind: "code",
        caption: "The shape of a todo",
        code: `{ id: 1, title: "Buy milk", done: false }`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Return a **new array** from every core function. Never change the one you were given — then undo, testing and rendering all stay simple.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "IDs must be unique. Take the highest existing id and add one, rather than using `todos.length`, which repeats after a removal.",
      },
    ],
    exercises: [
      {
        id: "todo-core",
        title: "Checkpoint 1 — the core functions",
        task: "Write three functions that never mutate their input:\n- **addTodo(todos, title)** — return a new array with `{ id, title: title.trim(), done: false }` appended. The id is the highest existing id plus one, or 1 when the list is empty.\n- **toggleTodo(todos, id)** — return a new array with `done` flipped on the matching todo.\n- **removeTodo(todos, id)** — return a new array without the matching todo.\n\nUnknown ids leave the list unchanged.",
        starter: `function addTodo(todos, title) {
  // your code
}

function toggleTodo(todos, id) {
  // your code
}

function removeTodo(todos, id) {
  // your code
}
`,
        hints: [
          "`addTodo` needs the next id: `Math.max(0, ...todos.map((t) => t.id)) + 1`.",
          "`toggleTodo` is a `map` — return a changed copy for the match, the original item otherwise.",
          "`removeTodo` is a `filter` on `todo.id !== id`. Both should return a new array, not touch the old one.",
        ],
        solution: `function addTodo(todos, title) {
  const nextId = Math.max(0, ...todos.map((todo) => todo.id)) + 1;
  return [...todos, { id: nextId, title: title.trim(), done: false }];
}

function toggleTodo(todos, id) {
  return todos.map((todo) =>
    todo.id === id ? { ...todo, done: !todo.done } : todo
  );
}

function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}`,
        exports: ["addTodo", "toggleTodo", "removeTodo"],
        tests: [
          {
            id: "todo-add",
            label: "Adds a trimmed todo with id 1",
            code: `const out = result.addTodo([], "  Buy milk  ");
eq(out.length, 1);
eq(out[0].id, 1);
eq(out[0].title, "Buy milk");
eq(out[0].done, false);`,
          },
          {
            id: "todo-add-id",
            label: "Continues numbering after the highest id",
            code: `const todos = [
  { id: 1, title: "a", done: false },
  { id: 4, title: "b", done: true },
];
const out = result.addTodo(todos, "c");
eq(out.length, 3);
eq(out[2].id, 5);
eq(todos.length, 2, "the original array was mutated");`,
          },
          {
            id: "todo-toggle",
            label: "Toggles done without mutating",
            code: `const todos = [{ id: 2, title: "a", done: false }];
const out = result.toggleTodo(todos, 2);
eq(out[0].done, true);
eq(todos[0].done, false, "the original todo was mutated");`,
          },
          {
            id: "todo-remove",
            label: "Removes the matching todo",
            code: `const out = result.removeTodo(
  [
    { id: 1, title: "a", done: false },
    { id: 2, title: "b", done: false },
  ],
  1
);
eq(out.length, 1);
eq(out[0].id, 2);`,
          },
        ],
      },
      {
        id: "todo-render",
        title: "Checkpoint 2 — render the list",
        task: "Write **render(todos)** that replaces the contents of `#app` with `<ul id=\"list\">` containing one `<li>` per todo:\n- the `<li>` text is the todo title\n- it has `data-id` set to the todo id\n- it has the class `done` when the todo is done\n\nThe list must exist even when there are no todos.",
        starter: `function render(todos) {
  const app = document.getElementById("app");
  // build the list
}
`,
        hints: [
          "Clear first: `app.innerHTML = \"\";` then create the `<ul>` once.",
          "Inside the loop: `item.textContent = todo.title; item.dataset.id = String(todo.id);`",
          "`if (todo.done) item.classList.add(\"done\");` and append the list at the end.",
        ],
        solution: `function render(todos) {
  const app = document.getElementById("app");
  app.innerHTML = "";

  const list = document.createElement("ul");
  list.id = "list";

  for (const todo of todos) {
    const item = document.createElement("li");
    item.textContent = todo.title;
    item.dataset.id = String(todo.id);
    if (todo.done) item.classList.add("done");
    list.append(item);
  }

  app.append(list);
}`,
        exports: ["render"],
        tests: [
          {
            id: "render-items",
            label: "Renders one item per todo",
            code: `result.render([
  { id: 1, title: "Buy milk", done: false },
  { id: 2, title: "Ship it", done: true },
]);
const items = document.querySelectorAll("#list li");
eq(items.length, 2);
eq(items[0].textContent.trim(), "Buy milk");
eq(items[0].getAttribute("data-id"), "1");`,
          },
          {
            id: "render-done",
            label: "Marks completed todos",
            code: `result.render([{ id: 2, title: "Ship it", done: true }]);
const item = document.querySelector("#list li");
eq(item.classList.contains("done"), true);`,
          },
          {
            id: "render-replace",
            label: "Re-rendering replaces instead of duplicating",
            code: `result.render([{ id: 1, title: "One", done: false }]);
result.render([{ id: 1, title: "One", done: false }]);
eq(document.querySelectorAll("#list li").length, 1);`,
          },
          {
            id: "render-empty",
            label: "Still renders an empty list",
            code: `result.render([]);
ok(document.querySelector("#list"), "the list is missing when there are no todos");
eq(document.querySelectorAll("#list li").length, 0);`,
          },
        ],
      },
    ],
  },
  {
    slug: "project-quiz",
    module: "projects",
    title: "Project: Quiz app",
    summary:
      "Score answers from a data structure, then render a question that reacts to clicks.",
    minutes: 30,
    blocks: [
      {
        kind: "p",
        text: "A quiz is a small state machine: questions, a current index, and a score. The data drives everything, so the same code works for three questions or three hundred.",
      },
      {
        kind: "code",
        caption: "The data shape",
        code: `const questions = [
  {
    id: "q1",
    prompt: "Which keyword declares a constant?",
    options: ["let", "const", "var"],
    answer: 1,
  },
];

const answers = { q1: 1 }; // question id -> chosen option index`,
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Score** — compare the chosen index with the correct one for every question.",
          "**Render** — show the prompt, one button per option, and feedback after a click.",
          "In the full app you would track `currentIndex`, disable buttons after answering, and show a result screen at the end.",
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "Compare ids, not array positions. If a question is skipped or the array is reordered, positions lie and ids do not.",
      },
    ],
    exercises: [
      {
        id: "quiz-score",
        title: "Checkpoint 1 — score the answers",
        task: "Write **scoreAnswers(questions, answers)** that returns how many questions were answered correctly. `answers` maps a question id to the chosen option index. Unanswered questions count as wrong.",
        starter: `function scoreAnswers(questions, answers) {
  // your code
}
`,
        hints: [
          "Loop over `questions` and compare `answers[question.id]` with `question.answer`.",
          "Start a `score` counter at 0 and add 1 for each match.",
          "Use `===` so that an unanswered question (`undefined`) never matches index 0.",
        ],
        solution: `function scoreAnswers(questions, answers) {
  let score = 0;
  for (const question of questions) {
    if (answers[question.id] === question.answer) score += 1;
  }
  return score;
}`,
        exports: ["scoreAnswers"],
        tests: [
          {
            id: "score-all",
            label: "Counts every correct answer",
            code: `const questions = [
  { id: "q1", answer: 1 },
  { id: "q2", answer: 0 },
];
eq(result.scoreAnswers(questions, { q1: 1, q2: 0 }), 2);`,
          },
          {
            id: "score-partial",
            label: "Counts only the correct ones",
            code: `const questions = [
  { id: "q1", answer: 1 },
  { id: "q2", answer: 0 },
];
eq(result.scoreAnswers(questions, { q1: 1, q2: 2 }), 1);`,
          },
          {
            id: "score-empty",
            label: "Unanswered questions are wrong",
            code: `const questions = [{ id: "q1", answer: 0 }];
eq(result.scoreAnswers(questions, {}), 0, "an unanswered question matched index 0");`,
          },
        ],
      },
      {
        id: "quiz-render",
        title: "Checkpoint 2 — render a question",
        task: "Write **renderQuestion(question)** that replaces `#app` with:\n- `<p id=\"prompt\">` containing the prompt\n- one `<button class=\"option\">` per option, in order\n- `<p id=\"feedback\">`, initially empty\n\nWhen a button is clicked, set the feedback to `Correct` if its index matches `question.answer`, otherwise `Not quite`.",
        starter: `function renderQuestion(question) {
  const app = document.getElementById("app");
  // your code
}
`,
        hints: [
          "Create the prompt and feedback paragraphs first, then append them around the buttons.",
          "`question.options.forEach((option, index) => { ... })` gives you the index for free.",
          "Inside the click handler compare `index === question.answer`, then set `feedback.textContent`.",
        ],
        solution: `function renderQuestion(question) {
  const app = document.getElementById("app");
  app.innerHTML = "";

  const prompt = document.createElement("p");
  prompt.id = "prompt";
  prompt.textContent = question.prompt;

  const feedback = document.createElement("p");
  feedback.id = "feedback";

  app.append(prompt);

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => {
      feedback.textContent = index === question.answer ? "Correct" : "Not quite";
    });
    app.append(button);
  });

  app.append(feedback);
}`,
        exports: ["renderQuestion"],
        tests: [
          {
            id: "render-prompt",
            label: "Renders the prompt and one button per option",
            code: `result.renderQuestion({
  id: "q1",
  prompt: "Capital of France?",
  options: ["Paris", "Rome", "Madrid"],
  answer: 0,
});
eq(document.querySelector("#prompt").textContent.trim(), "Capital of France?");
eq(document.querySelectorAll("button.option").length, 3);`,
          },
          {
            id: "render-correct",
            label: "The correct option says Correct",
            code: `result.renderQuestion({
  id: "q1",
  prompt: "Capital of France?",
  options: ["Paris", "Rome", "Madrid"],
  answer: 0,
});
document.querySelectorAll("button.option")[0].click();
eq(document.querySelector("#feedback").textContent.trim(), "Correct");`,
          },
          {
            id: "render-wrong",
            label: "A wrong option says Not quite",
            code: `result.renderQuestion({
  id: "q1",
  prompt: "Capital of France?",
  options: ["Paris", "Rome", "Madrid"],
  answer: 0,
});
document.querySelectorAll("button.option")[2].click();
eq(document.querySelector("#feedback").textContent.trim(), "Not quite");`,
          },
        ],
      },
    ],
  },
  {
    slug: "project-weather",
    module: "projects",
    title: "Project: Weather app",
    summary:
      "Fetch a city, format the data, and handle the city that does not exist.",
    minutes: 30,
    blocks: [
      {
        kind: "p",
        text: "The weather app is the classic first fetch project. The interesting part is not the happy path — it is what happens when the city is missing or the network fails.",
      },
      {
        kind: "code",
        caption: "What the endpoint returns",
        code: `// GET https://api.example.com/weather?city=London
{
  "city": "London",
  "tempC": 12,
  "condition": "Rain"
}`,
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Format** — turn the raw object into a line of text, and decide what counts as freezing.",
          "**Load** — fetch, check `response.ok`, and return a friendly message instead of throwing.",
          "In the full app: an input, a submit handler, a loading state, and `catch` for network errors.",
        ],
      },
      {
        kind: "note",
        tone: "warn",
        text: "`response.json()` on a 404 may succeed and give you `{ error: \"Not found\" }`. Check `response.ok` before you trust the body.",
      },
    ],
    exercises: [
      {
        id: "weather-format",
        title: "Checkpoint 1 — format the reading",
        task: "Write two functions:\n- **formatWeather(data)** returns `\"<rounded temp>°C · <condition>\"`, rounding with `Math.round`. Example: `\"12°C · Rain\"`.\n- **isFreezing(tempC)** returns `true` when the temperature is 0 or below.\n\nUse the `·` character (middle dot) exactly as shown.",
        starter: `function formatWeather(data) {
  // your code
}

function isFreezing(tempC) {
  // your code
}
`,
        hints: [
          "`Math.round(data.tempC)` handles 11.6 → 12 as well as -3 → -3.",
          "A template literal keeps the units readable: `${...}°C · ${...}`.",
          "Freezing includes zero: `tempC <= 0`.",
        ],
        solution: `function formatWeather(data) {
  return \`\${Math.round(data.tempC)}°C · \${data.condition}\`;
}

function isFreezing(tempC) {
  return tempC <= 0;
}`,
        exports: ["formatWeather", "isFreezing"],
        tests: [
          {
            id: "format-london",
            label: "Formats a warm reading",
            code: `eq(result.formatWeather({ city: "London", tempC: 12, condition: "Rain" }), "12°C · Rain");`,
          },
          {
            id: "format-oslo",
            label: "Keeps negative temperatures",
            code: `eq(result.formatWeather({ city: "Oslo", tempC: -3, condition: "Snow" }), "-3°C · Snow");`,
          },
          {
            id: "format-round",
            label: "Rounds the temperature",
            code: `eq(result.formatWeather({ tempC: 11.6, condition: "Clear" }), "12°C · Clear");`,
          },
          {
            id: "format-freezing",
            label: "Zero counts as freezing",
            code: `eq(result.isFreezing(-3), true);
eq(result.isFreezing(0), true);
eq(result.isFreezing(12), false);`,
          },
        ],
      },
      {
        id: "weather-load",
        title: "Checkpoint 2 — load a city",
        task: "Write an **async** function **loadCity(city)** that fetches `https://api.example.com/weather?city=<city>` and:\n- returns the formatted reading (`\"12°C · Rain\"`) when the response is ok\n- returns `\"City not found\"` when it is not\n\nThe `format` helper is already written for you.",
        starter: `function format(data) {
  return \`\${Math.round(data.tempC)}°C · \${data.condition}\`;
}

async function loadCity(city) {
  // your code
}
`,
        hints: [
          "Build the URL with the city included: `\"https://api.example.com/weather?city=\" + city`.",
          "`const response = await fetch(url);` then `if (!response.ok) return \"City not found\";`",
          "Await `response.json()` and pass the data to `format`.",
        ],
        solution: `function format(data) {
  return \`\${Math.round(data.tempC)}°C · \${data.condition}\`;
}

async function loadCity(city) {
  const response = await fetch(
    "https://api.example.com/weather?city=" + city
  );
  if (!response.ok) return "City not found";

  const data = await response.json();
  return format(data);
}`,
        exports: ["loadCity"],
        tests: [
          {
            id: "load-london",
            label: "Loads and formats London",
            code: `eq(await result.loadCity("London"), "12°C · Rain");`,
          },
          {
            id: "load-oslo",
            label: "Loads and formats Oslo",
            code: `eq(await result.loadCity("Oslo"), "-3°C · Snow");`,
          },
          {
            id: "load-missing",
            label: "Handles a city that does not exist",
            code: `eq(await result.loadCity("Paris"), "City not found");`,
          },
        ],
      },
    ],
  },
  {
    slug: "project-calculator",
    module: "projects",
    title: "Project: Calculator",
    summary:
      "Turn a string of button presses into state — the reducer pattern in miniature.",
    minutes: 30,
    blocks: [
      {
        kind: "p",
        text: "A calculator is a state machine with a tiny vocabulary: digits, four operators, equals, clear. Every button press produces the next state. Keep that function pure and the UI becomes a thin shell.",
      },
      {
        kind: "code",
        caption: "The state",
        code: `{
  display: "0",   // what the screen shows, always a string
  stored: null,   // the number waiting for an operator
  op: null,       // "+", "-", "*", "/" or null
  fresh: true     // true when the next digit starts a new number
}`,
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Calculate** — one function, four operators, and an error for anything unknown.",
          "**Press** — a reducer that takes the state and a key and returns the next state.",
          "In the full app: render the display, map buttons to keys, and keep the state in one variable.",
        ],
      },
      {
        kind: "note",
        tone: "warn",
        text: "Floating point is not exact: `0.1 + 0.2` is `0.30000000000000004`. Real calculators round the display or use integer cents. Know the limitation before you ship one.",
      },
    ],
    exercises: [
      {
        id: "calculator-calculate",
        title: "Checkpoint 1 — calculate",
        task: "Write **calculate(a, op, b)** that supports `+`, `-`, `*` and `/`.\n- dividing by zero throws an `Error` with the message `Cannot divide by zero`\n- an unknown operator throws an `Error` (any message)\n- everything else returns the number",
        starter: `function calculate(a, op, b) {
  // your code
}
`,
        hints: [
          "A `switch (op)` with one `case` per operator is easy to read.",
          "Check `b === 0` inside the division branch, before returning.",
          "After the switch, throw for the unknown operator — then nothing can fall through silently.",
        ],
        solution: `function calculate(a, op, b) {
  switch (op) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "*":
      return a * b;
    case "/":
      if (b === 0) throw new Error("Cannot divide by zero");
      return a / b;
    default:
      throw new Error("Unknown operator: " + op);
  }
}`,
        exports: ["calculate"],
        tests: [
          {
            id: "calc-add",
            label: "Adds",
            code: `eq(result.calculate(2, "+", 3), 5);`,
          },
          {
            id: "calc-subtract",
            label: "Subtracts into negatives",
            code: `eq(result.calculate(5, "-", 8), -3);`,
          },
          {
            id: "calc-divide",
            label: "Divides",
            code: `eq(result.calculate(9, "/", 3), 3);`,
          },
          {
            id: "calc-zero",
            label: "Refuses to divide by zero",
            code: `throws(() => result.calculate(1, "/", 0), "dividing by zero should throw");`,
          },
          {
            id: "calc-unknown",
            label: "Refuses an unknown operator",
            code: `throws(() => result.calculate(1, "?", 2), "an unknown operator should throw");`,
          },
        ],
      },
      {
        id: "calculator-press",
        title: "Checkpoint 2 — press a key",
        task: "Write **press(state, key)** that returns the next state and never mutates the old one.\n\n- **digit** — if `fresh`, the digit replaces the display; otherwise append it. Set `fresh: false`.\n- **operator** (`+ - * /`) — store `Number(display)` in `stored`, save `op`, set `fresh: true`.\n- **`=`** — compute `stored op display`. Write the result into `display` as a string and reset `stored`, `op` to `null` and `fresh` to `true`. If the result is not finite, show `\"Error\"`.\n- **`C`** — back to `{ display: \"0\", stored: null, op: null, fresh: true }`.\n- anything else — return the state unchanged.\n\nThe `compute` helper is already written for you.",
        starter: `function compute(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return a / b;
}

function press(state, key) {
  // your code
}
`,
        hints: [
          "Handle the digit case first: `if (key >= \"0\" && key <= \"9\")`.",
          "Return copies, never assignments: `return { ...state, display: ..., fresh: false };`",
          "For `=`: `const value = compute(state.stored, state.op, Number(state.display));` then check `Number.isFinite(value)`.",
        ],
        solution: `function compute(a, op, b) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return a / b;
}

function press(state, key) {
  if (key >= "0" && key <= "9") {
    return {
      ...state,
      display: state.fresh ? key : state.display + key,
      fresh: false,
    };
  }

  if (key === "+" || key === "-" || key === "*" || key === "/") {
    return {
      ...state,
      stored: Number(state.display),
      op: key,
      fresh: true,
    };
  }

  if (key === "=") {
    if (state.op === null) return state;

    const value = compute(state.stored, state.op, Number(state.display));
    return {
      display: Number.isFinite(value) ? String(value) : "Error",
      stored: null,
      op: null,
      fresh: true,
    };
  }

  if (key === "C") {
    return { display: "0", stored: null, op: null, fresh: true };
  }

  return state;
}`,
        exports: ["press"],
        tests: [
          {
            id: "press-digits",
            label: "Digits append to the display",
            code: `const start = { display: "0", stored: null, op: null, fresh: true };
const out = result.press(result.press(start, "7"), "5");
eq(out.display, "75");`,
          },
          {
            id: "press-operator",
            label: "An operator remembers the number",
            code: `const out = result.press(
  { display: "7", stored: null, op: null, fresh: true },
  "+"
);
eq(out.op, "+");
eq(out.stored, 7);
eq(out.fresh, true);`,
          },
          {
            id: "press-equals",
            label: "Equals computes the result",
            code: `const out = result.press(
  { display: "3", stored: 7, op: "+", fresh: true },
  "="
);
eq(out.display, "10");
eq(out.stored, null);
eq(out.op, null);`,
          },
          {
            id: "press-fresh",
            label: "A digit after equals starts a new number",
            code: `const afterEquals = result.press(
  { display: "3", stored: 7, op: "+", fresh: true },
  "="
);
eq(result.press(afterEquals, "4").display, "4");`,
          },
          {
            id: "press-error",
            label: "Division by zero shows Error",
            code: `const out = result.press(
  { display: "0", stored: 5, op: "/", fresh: true },
  "="
);
eq(out.display, "Error");`,
          },
          {
            id: "press-clear",
            label: "C resets everything",
            code: `const out = result.press(
  { display: "10", stored: 7, op: "+", fresh: true },
  "C"
);
eq(out.display, "0");
eq(out.stored, null);
eq(out.op, null);`,
          },
        ],
      },
    ],
  },
];

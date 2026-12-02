import type { Lesson } from "./types";

export const browserLessons: Lesson[] = [
  {
    slug: "dom",
    module: "browser",
    title: "The DOM: your page as a tree of objects",
    summary:
      "Select elements, read and write text, create nodes and put them on the page.",
    minutes: 11,
    blocks: [
      {
        kind: "p",
        text: "When the browser loads HTML it builds a **DOM** — a tree of objects you can read and change from JavaScript. Every element is a node with properties like `textContent`, `classList` and `children`.",
      },
      {
        kind: "code",
        caption: "Selecting elements",
        code: `document.getElementById("app");        // one element by id
document.querySelector(".card");       // first match for a CSS selector
document.querySelectorAll("li");       // a NodeList of every match

const app = document.querySelector("#app");
app.textContent;                       // everything as text
app.innerHTML;                         // the HTML inside`,
      },
      {
        kind: "p",
        text: "`textContent` reads or writes plain text — the browser escapes it for you, so it is safe for user input. `innerHTML` parses a string as HTML. It is convenient and dangerous: never send user input through it.",
      },
      {
        kind: "code",
        caption: "Creating and inserting nodes",
        code: `const item = document.createElement("li");
item.textContent = "Write a loop";
item.classList.add("done");
item.dataset.id = "42";        // becomes data-id="42"

const list = document.querySelector("#list");
list.append(item);             // add as the last child
list.prepend(item);            // add as the first child
item.remove();                 // take it out again`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "The sandbox on this page is a real, empty document with one `<div id=\"app\">`. Everything you build in code appears in the preview after you run it.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "A script that runs before the element exists gets `null`. Either place the script at the end of the body, or wait for `DOMContentLoaded`. In this sandbox `#app` already exists.",
      },
    ],
    playground: {
      caption: "Build a small list",
      code: `const app = document.getElementById("app");
app.innerHTML = "";

const heading = document.createElement("h2");
heading.textContent = "Today";

const list = document.createElement("ul");
for (const task of ["Read a lesson", "Write code", "Run the tests"]) {
  const item = document.createElement("li");
  item.textContent = task;
  list.append(item);
}

app.append(heading, list);`,
    },
    exercises: [
      {
        id: "dom-render-list",
        title: "Render a reading list",
        task: "Given the `books` array, render a `<ul id=\"library\">` inside `#app` with one `<li>` per book. Each item shows the title and the year in parentheses: `Eloquent JavaScript (2018)`.\n\nBuild the elements with `createElement` instead of gluing HTML strings.",
        starter: `const books = [
  { title: "Eloquent JavaScript", year: 2018 },
  { title: "You Don't Know JS", year: 2014 },
  { title: "JavaScript: The Good Parts", year: 2008 },
];

const app = document.getElementById("app");

// create <ul id="library">, add one <li> per book, then append it to #app
`,
        hints: [
          "Create the list once: `const list = document.createElement(\"ul\"); list.id = \"library\";`",
          "Inside a `for...of` loop create an `<li>`, set `textContent`, and `list.append(item)`.",
          "Append the finished list to `#app` after the loop: `app.append(list);`",
        ],
        solution: `const books = [
  { title: "Eloquent JavaScript", year: 2018 },
  { title: "You Don't Know JS", year: 2014 },
  { title: "JavaScript: The Good Parts", year: 2008 },
];

const app = document.getElementById("app");
const list = document.createElement("ul");
list.id = "library";

for (const book of books) {
  const item = document.createElement("li");
  item.textContent = \`\${book.title} (\${book.year})\`;
  list.append(item);
}

app.append(list);`,
        exports: [],
        tests: [
          {
            id: "dom-list",
            label: "Creates a list with three items",
            code: `const list = document.querySelector("#library");
ok(list, "no <ul id=\\"library\\"> was found");
eq(list.querySelectorAll("li").length, 3);`,
          },
          {
            id: "dom-first-item",
            label: "The first item has title and year",
            code: `eq(document.querySelector("#library li").textContent.trim(), "Eloquent JavaScript (2018)");`,
          },
          {
            id: "dom-last-item",
            label: "The last item has title and year",
            code: `const items = document.querySelectorAll("#library li");
eq(items[items.length - 1].textContent.trim(), "JavaScript: The Good Parts (2008)");`,
          },
        ],
      },
    ],
  },
  {
    slug: "events",
    module: "browser",
    title: "Events: making the page respond",
    summary:
      "addEventListener, the event object, and reading state back out of the DOM.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "An event is something that happens: a click, a key press, a submit. You subscribe with `addEventListener(type, handler)`. The handler runs later, when the event happens.",
      },
      {
        kind: "code",
        caption: "A click handler",
        code: `const button = document.querySelector("#save");

button.addEventListener("click", (event) => {
  console.log("clicked", event.target);
});

// Removing needs the same function reference:
function onKey(event) {
  if (event.key === "Escape") console.log("cancel");
}
document.addEventListener("keydown", onKey);
document.removeEventListener("keydown", onKey);`,
      },
      {
        kind: "p",
        text: "The handler receives an event object. `event.target` is the element that fired it, `event.currentTarget` is the element the listener is attached to. `event.preventDefault()` cancels the browser's default action.",
      },
      {
        kind: "h",
        text: "One listener for many elements",
      },
      {
        kind: "p",
        text: "Events bubble up from the target to its ancestors. Attach one listener to a parent and inspect `event.target` — this is **event delegation**, and it keeps working when you add children later.",
      },
      {
        kind: "code",
        caption: "Delegation",
        code: `const list = document.querySelector("#list");

list.addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;
  item.classList.toggle("done");
});`,
      },
      {
        kind: "note",
        tone: "tip",
        text: "Store the truth in JavaScript variables and re-render from them. Reading state out of `textContent` works for tiny demos but fights you as soon as the UI grows.",
      },
    ],
    playground: {
      caption: "Click the button — twice, in code",
      code: `const app = document.getElementById("app");
app.innerHTML = \`<button id="add">+1</button> <span id="count">0</span>\`;

const button = document.querySelector("#add");
const output = document.querySelector("#count");

button.addEventListener("click", () => {
  output.textContent = String(Number(output.textContent) + 1);
});

button.click();
button.click();

console.log(output.textContent); // 2`,
    },
    exercises: [
      {
        id: "events-counter",
        title: "Wire up a counter",
        task: "The button and the counter already exist. Add a **click** listener to `#add` that increases the number in `#count` by one each time. Keep the value as a number, not a string.",
        starter: `const app = document.getElementById("app");
app.innerHTML = \`
  <button id="add">+1</button>
  <span id="count">0</span>
\`;

const button = document.querySelector("#add");
const output = document.querySelector("#count");

// your listener here
`,
        hints: [
          "`button.addEventListener(\"click\", () => { ... });`",
          "Read the current value with `Number(output.textContent)`, add one, write it back as a string.",
          "`output.textContent = String(Number(output.textContent) + 1);`",
        ],
        solution: `const app = document.getElementById("app");
app.innerHTML = \`
  <button id="add">+1</button>
  <span id="count">0</span>
\`;

const button = document.querySelector("#add");
const output = document.querySelector("#count");

button.addEventListener("click", () => {
  output.textContent = String(Number(output.textContent) + 1);
});`,
        exports: [],
        tests: [
          {
            id: "counter-one",
            label: "One click adds one",
            code: `const button = document.querySelector("#add");
const output = document.querySelector("#count");
ok(button && output, "the button or counter is missing");
const before = Number(output.textContent);
button.click();
eq(Number(output.textContent), before + 1);`,
          },
          {
            id: "counter-two",
            label: "Two clicks add two",
            code: `const button = document.querySelector("#add");
const output = document.querySelector("#count");
const before = Number(output.textContent);
button.click();
button.click();
eq(Number(output.textContent), before + 2);`,
          },
          {
            id: "counter-number",
            label: "Stores a real number, not text glued together",
            code: `const button = document.querySelector("#add");
const output = document.querySelector("#count");
button.click();
ok(!output.textContent.includes("undefined"), "the counter text contains 'undefined'");
ok(Number.isFinite(Number(output.textContent)), "the counter is not a number");`,
          },
        ],
      },
    ],
  },
  {
    slug: "forms",
    module: "browser",
    title: "Forms: reading input and validating it",
    summary:
      "Read values, intercept submit with preventDefault, trim input and show feedback.",
    minutes: 10,
    blocks: [
      {
        kind: "p",
        text: "An `<input>` holds its current text in `.value` — always a string, even for `type=\"number\"`. Checkboxes use `.checked`. Read the value at the moment you need it, not once at startup.",
      },
      {
        kind: "code",
        caption: "A minimal form",
        code: `<form id="signup">
  <input id="email" type="email" placeholder="you@example.com" />
  <button type="submit">Sign up</button>
</form>
<p id="msg" role="status"></p>

<script>
  const form = document.querySelector("#signup");
  const email = document.querySelector("#email");
  const msg = document.querySelector("#msg");

  form.addEventListener("submit", (event) => {
    event.preventDefault();          // stop the page reload
    const value = email.value.trim();

    if (!value) {
      msg.textContent = "Email required";
    } else if (!value.includes("@")) {
      msg.textContent = "Enter a valid email";
    } else {
      msg.textContent = \`Thanks, \${value}\`;
    }
  });
</script>`,
      },
      {
        kind: "p",
        text: "Without `event.preventDefault()` the browser navigates and your JavaScript never gets to respond. That is the single most common form bug.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "On a real page you also get free checks from the browser: `type=\"email\"`, `required`, `minLength`, and `form.checkValidity()`. Use them, then still validate on the server — the client can lie.",
      },
      {
        kind: "note",
        tone: "warn",
        text: "Always `.trim()` text input before validating. A field with one space is not filled in.",
      },
    ],
    playground: {
      caption: "Submit the form from code",
      code: `const app = document.getElementById("app");
app.innerHTML = \`
  <form id="signup">
    <input id="email" placeholder="you@example.com" />
    <button type="submit">Sign up</button>
  </form>
  <p id="msg"></p>
\`;

const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = email.value.trim();
  msg.textContent = value.includes("@") ? \`Thanks, \${value}\` : "Enter a valid email";
});

email.value = "ada@example.com";
form.dispatchEvent(new Event("submit", { cancelable: true }));
console.log(msg.textContent);`,
    },
    exercises: [
      {
        id: "forms-signup",
        title: "Validate an email signup",
        task: "The form and the message paragraph are already built. Listen for **submit** and:\n1. call `event.preventDefault()`\n2. trim `email.value`\n3. set `#msg` to `Email required` when empty, `Enter a valid email` when it has no `@`, otherwise `Thanks, <email>`.",
        starter: `const app = document.getElementById("app");
app.innerHTML = \`
  <form id="signup">
    <input id="email" placeholder="you@example.com" />
    <button type="submit">Sign up</button>
  </form>
  <p id="msg"></p>
\`;

const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");

// your listener here
`,
        hints: [
          "`form.addEventListener(\"submit\", (event) => { ... })`",
          "Call `event.preventDefault()` first, then `const value = email.value.trim();`",
          "Use `if (!value)`, `else if (!value.includes(\"@\"))`, `else` — and write each message to `msg.textContent`.",
        ],
        solution: `const app = document.getElementById("app");
app.innerHTML = \`
  <form id="signup">
    <input id="email" placeholder="you@example.com" />
    <button type="submit">Sign up</button>
  </form>
  <p id="msg"></p>
\`;

const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const value = email.value.trim();

  if (!value) {
    msg.textContent = "Email required";
  } else if (!value.includes("@")) {
    msg.textContent = "Enter a valid email";
  } else {
    msg.textContent = \`Thanks, \${value}\`;
  }
});`,
        exports: [],
        tests: [
          {
            id: "form-empty",
            label: "Empty submit asks for an email",
            code: `const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");
ok(form, "the form was not rendered");
email.value = "   ";
const event = new Event("submit", { cancelable: true });
form.dispatchEvent(event);
eq(msg.textContent.trim(), "Email required");
eq(event.defaultPrevented, true, "call event.preventDefault()");`,
          },
          {
            id: "form-invalid",
            label: "Rejects a value without @",
            code: `const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");
email.value = "nope";
form.dispatchEvent(new Event("submit", { cancelable: true }));
eq(msg.textContent.trim(), "Enter a valid email");`,
          },
          {
            id: "form-valid",
            label: "Accepts a valid email",
            code: `const form = document.querySelector("#signup");
const email = document.querySelector("#email");
const msg = document.querySelector("#msg");
email.value = "ada@example.com";
form.dispatchEvent(new Event("submit", { cancelable: true }));
eq(msg.textContent.trim(), "Thanks, ada@example.com");`,
          },
        ],
      },
    ],
  },
];

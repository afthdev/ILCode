const RUNTIME = `
var DB = {
  "https://api.example.com/users": [
    { id: 1, name: "Ada", role: "engineer" },
    { id: 2, name: "Grace", role: "admiral" },
    { id: 3, name: "Alan", role: "mathematician" }
  ],
  "https://api.example.com/todos": [
    { id: 1, title: "Read chapter 1", done: true },
    { id: 2, title: "Write a loop", done: false },
    { id: 3, title: "Ship the project", done: false }
  ],
  "https://api.example.com/weather?city=London": { city: "London", tempC: 12, condition: "Rain" },
  "https://api.example.com/weather?city=Tokyo": { city: "Tokyo", tempC: 24, condition: "Clear" },
  "https://api.example.com/weather?city=Oslo": { city: "Oslo", tempC: -3, condition: "Snow" }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function fakeFetch(url) {
  return new Promise(function (resolve) {
    setTimeout(function () {
      var data = DB[url];
      if (data === undefined) {
        resolve({
          ok: false,
          status: 404,
          json: function () { return Promise.resolve({ error: "Not found" }); }
        });
        return;
      }
      resolve({
        ok: true,
        status: 200,
        json: function () { return Promise.resolve(clone(data)); }
      });
    }, 20);
  });
}

function show(value) {
  if (value === undefined) return "undefined";
  if (typeof value === "function") return "a function";
  if (value instanceof Error) return value.name + ": " + value.message;
  try { return JSON.stringify(value); } catch (err) { return String(value); }
}

function eq(actual, expected, message) {
  if (show(actual) !== show(expected)) {
    throw new Error((message ? message + " — " : "") + "expected " + show(expected) + ", got " + show(actual));
  }
}

function ok(value, message) {
  if (!value) throw new Error(message || "expected a truthy value, got " + show(value));
}

function throws(fn, message) {
  var didThrow = false;
  try { fn(); } catch (err) { didThrow = true; }
  if (!didThrow) throw new Error(message || "expected an error to be thrown");
}

function formatLog(value) {
  if (typeof value === "string") return value;
  return show(value);
}

function makeLogger(sink) {
  function add(level) {
    return function () {
      var parts = [];
      for (var i = 0; i < arguments.length; i++) parts.push(formatLog(arguments[i]));
      sink.push({ level: level, text: parts.join(" ") });
    };
  }
  return {
    log: add("log"),
    info: add("info"),
    warn: add("warn"),
    error: add("error"),
    debug: add("log"),
    table: add("log")
  };
}

function makeStorage() {
  var data = {};
  return {
    getItem: function (key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem: function (key, value) { data[key] = String(value); },
    removeItem: function (key) { delete data[key]; },
    clear: function () { data = {}; }
  };
}

function describe(err) {
  if (err instanceof Error) return err.name + ": " + err.message;
  return String(err);
}

async function execute(payload) {
  var names = payload.exports || [];
  var tests = payload.tests || [];
  var logs = [];
  var logger = makeLogger(logs);
  var results = [];
  var error = null;
  var env = {};

  try {
    var exportLines = names.map(function (name) {
      return JSON.stringify(name) + ": (typeof " + name + ' === "undefined" ? undefined : ' + name + ")";
    });
    var source =
      '"use strict";\\nreturn (async function () {\\n' +
      payload.code +
      "\\n;return {" + exportLines.join(",") + "};\\n})();";
    var factory = new Function("console", "fakeFetch", "fetch", "localStorage", source);
    env = await factory(logger, fakeFetch, fakeFetch, makeStorage());
  } catch (err) {
    error = describe(err);
  }

  // Give fire-and-forget promise chains a moment to log before replying.
  await new Promise(function (resolve) { setTimeout(resolve, 250); });

  if (!error) {
    for (var i = 0; i < tests.length; i++) {
      var test = tests[i];
      try {
        var testSource =
          '"use strict";\\nreturn (async function () {\\n' + test.code + "\\n})();";
        var runner = new Function("result", "eq", "ok", "throws", "logs", "console", testSource);
        await runner(env, eq, ok, throws, logs, logger);
        results.push({ id: test.id, pass: true });
      } catch (err) {
        results.push({ id: test.id, pass: false, message: describe(err) });
      }
    }
  }

  return { logs: logs, results: results, error: error };
}
`;

const IFRAME_HTML = `<!doctype html>
<html>
<head><meta charset="utf-8" /><title>runner</title></head>
<body>
<script>
(function () {
  "use strict";
${RUNTIME}
  window.addEventListener("message", async function (event) {
    var msg = event.data;
    if (!msg || msg.__jsEdu !== 1) return;

    document.body.innerHTML = '<div id="app"></div>';
    var outcome = await execute(msg.payload);
    var app = document.getElementById("app");

    event.source.postMessage(
      {
        __jsEduReply: msg.id,
        logs: outcome.logs,
        results: outcome.results,
        error: outcome.error,
        html: app ? app.innerHTML : ""
      },
      "*"
    );
  });
})();
</script>
</body>
</html>`;

const WORKER_SOURCE = `${RUNTIME}
self.onmessage = async function (event) {
  var msg = event.data;
  if (!msg || msg.__jsEdu !== 1) return;

  var outcome = await execute(msg.payload);
  outcome.html = "";
  self.postMessage(Object.assign({ __jsEduReply: msg.id }, outcome));
};
`;

import { runPython } from "./pythonSandbox";

export type RunTest = { id: string; label: string; code: string };

export type RunRequest = {
  lang?: "js" | "py";
  code: string;
  exports?: string[];
  tests?: RunTest[];
};

export type TestResult = { id: string; pass: boolean; message?: string };

export type RunOutcome = {
  logs: { level: string; text: string }[];
  results: TestResult[];
  error: string | null;
  html: string;
};

const TIMEOUT_MS = 7000;

type Pending = {
  resolve: (outcome: RunOutcome) => void;
  timer: ReturnType<typeof setTimeout>;
};

let worker: Worker | null = null;
let workerUrl: string | null = null;
let frame: HTMLIFrameElement | null = null;
let loading: Promise<HTMLIFrameElement> | null = null;
let bound = false;
let seq = 0;
const pending = new Map<number, Pending>();

function needsDom(request: RunRequest) {
  const haystack = [request.code, ...(request.tests ?? []).map((test) => test.code)].join("\n");
  return /\bdocument\b/.test(haystack);
}

function settle(data: { __jsEduReply?: number } & Partial<RunOutcome>) {
  if (!data || typeof data.__jsEduReply !== "number") return;
  const entry = pending.get(data.__jsEduReply);
  if (!entry) return;
  pending.delete(data.__jsEduReply);
  clearTimeout(entry.timer);
  entry.resolve({
    logs: data.logs ?? [],
    results: data.results ?? [],
    error: data.error ?? null,
    html: data.html ?? "",
  });
}

function bindListener() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  window.addEventListener("message", (event) => settle(event.data));
}

function failAll(message: string) {
  for (const [id, entry] of pending) {
    pending.delete(id);
    clearTimeout(entry.timer);
    entry.resolve({ logs: [], results: [], error: message, html: "" });
  }
  stopWorker();
}

function stopWorker() {
  if (worker) worker.terminate();
  worker = null;
  if (workerUrl) URL.revokeObjectURL(workerUrl);
  workerUrl = null;
}

function getWorker(): Worker {
  if (worker) return worker;

  workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  worker = new Worker(workerUrl);
  worker.onmessage = (event) => settle(event.data);
  worker.onerror = (event) => {
    event.preventDefault();
    failAll("Runner error: " + (event.message || "the worker could not start"));
  };
  return worker;
}

function resetFrame() {
  if (frame) frame.remove();
  frame = null;
  loading = null;
}

function getFrame(): Promise<HTMLIFrameElement> {
  if (loading) return loading;

  const iframe = document.createElement("iframe");
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("title", "JavaScript sandbox");
  iframe.style.cssText =
    "position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0;opacity:0;";
  iframe.srcdoc = IFRAME_HTML;
  frame = iframe;

  loading = new Promise((resolve) => {
    iframe.addEventListener("load", () => resolve(iframe), { once: true });
  });

  document.body.appendChild(iframe);
  return loading;
}

/** Runs code in a terminated-able worker, or in a sandboxed iframe when the DOM is needed. */
export async function runCode(request: RunRequest): Promise<RunOutcome> {
  if (request.lang === "py") {
    return runPython(request);
  }
  if (typeof window === "undefined") {
    return { logs: [], results: [], error: "The runner only works in a browser.", html: "" };
  }
  bindListener();

  const useDom = needsDom(request);
  const target = useDom ? await getFrame() : getWorker();
  const id = ++seq;

  return new Promise<RunOutcome>((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      if (useDom) resetFrame();
      else stopWorker();
      resolve({
        logs: [],
        results: [],
        error: "Timed out after 7 seconds — look for an infinite loop.",
        html: "",
      });
    }, TIMEOUT_MS);

    pending.set(id, { resolve, timer });

    const message = { __jsEdu: 1, id, payload: request };
    if (target instanceof Worker) target.postMessage(message);
    else target.contentWindow?.postMessage(message, "*");
  });
}

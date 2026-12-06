import type { RunOutcome, RunRequest } from "./sandbox";

const PYODIDE_VERSION = "v0.27.5";
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`;

/**
 * Python test helpers bootstrapped once per Pyodide worker instance.
 * Provides `eq`, `ok`, `throws`, `logs`, and a strict `result` namespace
 * so exercise tests read just like natural Python.
 */
const PYTHON_HARNESS = `
from types import SimpleNamespace

class _ExportsNamespace(SimpleNamespace):
    def __init__(self, values, missing):
        super().__init__(**values)
        self._missing = set(missing)

    def __getattr__(self, name):
        if name in self._missing:
            raise NameError(f"'{name}' is not defined in your code")
        raise AttributeError(f"'{name}' was not exported")

def __ilcode_eq(actual, expected, message=None):
    if actual != expected or (isinstance(actual, bool) != isinstance(expected, bool)):
        prefix = f"{message} — " if message else ""
        raise AssertionError(f"{prefix}expected {expected!r}, got {actual!r}")

def __ilcode_ok(value, message=None):
    if not value:
        raise AssertionError(message or f"expected a truthy value, got {value!r}")

def __ilcode_throws(fn, exc_type=Exception, message=None):
    if isinstance(exc_type, str):
        message = exc_type
        exc_type = Exception
    raised = False
    try:
        fn()
    except exc_type:
        raised = True
    except Exception as err:
        raise AssertionError(f"expected {exc_type.__name__}, got {type(err).__name__}: {err}")
    if not raised:
        raise AssertionError(message or f"expected {exc_type.__name__} to be raised")

def __ilcode_build_test_ns(user_ns, export_names, logs):
    values = {}
    missing = []
    for name in export_names:
        if name in user_ns:
            values[name] = user_ns[name]
        else:
            missing.append(name)
    return {
        "__name__": "__test__",
        "result": _ExportsNamespace(values, missing),
        "eq": __ilcode_eq,
        "ok": __ilcode_ok,
        "throws": __ilcode_throws,
        "logs": list(logs),
    }
`;

/**
 * TODO(security): Pyodide is loaded from jsDelivr pinned to exact patch version ${PYODIDE_VERSION}
 * inside a sandboxed Blob Web Worker (no DOM, no cookies, no storage access). Native Worker
 * importScripts does not support HTML SRI attributes; self-hosting Pyodide assets under /public
 * can replace the CDN URL if strict offline/SRI guarantees are required.
 */
const PYTHON_WORKER_SOURCE = `
importScripts("${PYODIDE_BASE_URL}pyodide.js");

let pyodide = null;
let activeSink = null;

function formatPythonError(err, brief) {
  const raw = err && err.message ? String(err.message) : String(err);
  const lines = raw.trim().split("\\n");
  if (brief) {
    const last = lines[lines.length - 1] || raw.trim();
    return last.replace(/^AssertionError:\s*/, "");
  }
  // Keep user <exec> frames and the final error line; drop noisy internal pyodide frames.
  const execIdx = lines.findIndex((line) => line.includes('File "<exec>"'));
  if (execIdx !== -1) {
    return lines.slice(execIdx).join("\\n").trim();
  }
  return raw.trim();
}

async function init() {
  pyodide = await loadPyodide({ indexURL: "${PYODIDE_BASE_URL}" });
  pyodide.setStdout({
    batched: (text) => {
      if (activeSink) activeSink.push({ level: "log", text: String(text) });
    },
  });
  pyodide.setStderr({
    batched: (text) => {
      if (activeSink) activeSink.push({ level: "error", text: String(text) });
    },
  });
  await pyodide.runPythonAsync(${JSON.stringify(PYTHON_HARNESS)});
  self.postMessage({ __pyEduReady: true });
}

const readyPromise = init().catch((err) => {
  self.postMessage({
    __pyEduInitError: "Could not load the Python runtime: " + (err && err.message ? err.message : String(err)),
  });
});

self.onmessage = async function (event) {
  const msg = event.data;
  if (!msg || msg.__pyEdu !== 1) return;

  await readyPromise;
  if (!pyodide) return;

  const payload = msg.payload || {};
  const names = payload.exports || [];
  const tests = payload.tests || [];
  const logs = [];
  const results = [];
  let error = null;

  const userNs = pyodide.toPy({ __name__: "__main__" });
  activeSink = logs;

  try {
    await pyodide.runPythonAsync(payload.code || "", { globals: userNs });
  } catch (err) {
    error = formatPythonError(err, false);
  } finally {
    activeSink = null;
  }

  if (!error && tests.length > 0) {
    const buildTestNs = pyodide.globals.get("__ilcode_build_test_ns");
    const pyExports = pyodide.toPy(names);
    const pyLogs = pyodide.toPy(logs.map((entry) => entry.text));

    try {
      for (let i = 0; i < tests.length; i++) {
        const test = tests[i];
        const testNs = buildTestNs(userNs, pyExports, pyLogs);
        try {
          await pyodide.runPythonAsync(test.code, { globals: testNs });
          results.push({ id: test.id, pass: true });
        } catch (err) {
          results.push({ id: test.id, pass: false, message: formatPythonError(err, true) });
        } finally {
          testNs.destroy();
        }
      }
    } finally {
      pyExports.destroy();
      pyLogs.destroy();
      buildTestNs.destroy();
    }
  }

  userNs.destroy();
  self.postMessage({
    __pyEduReply: msg.id,
    logs,
    results,
    error,
    html: "",
  });
};
`;

const LOAD_TIMEOUT_MS = 35000;
const RUN_TIMEOUT_MS = 7000;

type Pending = {
  resolve: (outcome: RunOutcome) => void;
  timer: ReturnType<typeof setTimeout> | null;
};

let worker: Worker | null = null;
let workerUrl: string | null = null;
let ready = false;
let initError: string | null = null;
let readyResolvers: Array<(err: string | null) => void> = [];
let loadTimer: ReturnType<typeof setTimeout> | null = null;
let seq = 0;
const pending = new Map<number, Pending>();

function stopPythonWorker() {
  if (loadTimer) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
  if (worker) worker.terminate();
  worker = null;
  if (workerUrl) URL.revokeObjectURL(workerUrl);
  workerUrl = null;
  ready = false;
  initError = null;
  readyResolvers = [];
}

function failAllPython(message: string) {
  for (const [id, entry] of pending) {
    pending.delete(id);
    if (entry.timer) clearTimeout(entry.timer);
    entry.resolve({ logs: [], results: [], error: message, html: "" });
  }
  const resolvers = readyResolvers;
  readyResolvers = [];
  for (const resolve of resolvers) resolve(message);
  stopPythonWorker();
}

function ensureWorker(): Promise<string | null> {
  if (ready) return Promise.resolve(null);
  if (initError) {
    const err = initError;
    stopPythonWorker();
    return Promise.resolve(err);
  }

  if (!worker) {
    workerUrl = URL.createObjectURL(
      new Blob([PYTHON_WORKER_SOURCE], { type: "text/javascript" }),
    );
    worker = new Worker(workerUrl);

    loadTimer = setTimeout(() => {
      failAllPython(
        "Timed out loading the Python runtime. Check your connection and try again.",
      );
    }, LOAD_TIMEOUT_MS);

    worker.onmessage = (event) => {
      const data = event.data;
      if (!data) return;

      if (data.__pyEduReady) {
        ready = true;
        if (loadTimer) {
          clearTimeout(loadTimer);
          loadTimer = null;
        }
        const resolvers = readyResolvers;
        readyResolvers = [];
        for (const resolve of resolvers) resolve(null);
        return;
      }

      if (typeof data.__pyEduInitError === "string") {
        initError = data.__pyEduInitError;
        if (loadTimer) {
          clearTimeout(loadTimer);
          loadTimer = null;
        }
        const resolvers = readyResolvers;
        readyResolvers = [];
        for (const resolve of resolvers) resolve(data.__pyEduInitError);
        return;
      }

      if (typeof data.__pyEduReply === "number") {
        const entry = pending.get(data.__pyEduReply);
        if (!entry) return;
        pending.delete(data.__pyEduReply);
        if (entry.timer) clearTimeout(entry.timer);
        entry.resolve({
          logs: data.logs ?? [],
          results: data.results ?? [],
          error: data.error ?? null,
          html: "",
        });
      }
    };

    worker.onerror = (event) => {
      event.preventDefault();
      failAllPython(
        "Python runner error: " + (event.message || "the worker could not start"),
      );
    };
  }

  return new Promise((resolve) => {
    readyResolvers.push(resolve);
  });
}

/** Runs Python code and exercise assertions inside a Pyodide Web Worker. */
export async function runPython(request: RunRequest): Promise<RunOutcome> {
  if (typeof window === "undefined") {
    return { logs: [], results: [], error: "The runner only works in a browser.", html: "" };
  }

  const startupError = await ensureWorker();
  if (startupError || !worker) {
    return {
      logs: [],
      results: [],
      error: startupError || "Python runtime is unavailable.",
      html: "",
    };
  }

  const activeWorker = worker;
  const id = ++seq;

  return new Promise<RunOutcome>((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      stopPythonWorker();
      resolve({
        logs: [],
        results: [],
        error: "Timed out after 7 seconds — look for an infinite loop.",
        html: "",
      });
    }, RUN_TIMEOUT_MS);

    pending.set(id, { resolve, timer });
    activeWorker.postMessage({ __pyEdu: 1, id, payload: request });
  });
}

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "do", "break", "continue", "new", "class", "extends", "super", "this",
  "try", "catch", "finally", "throw", "typeof", "instanceof", "in", "of",
  "switch", "case", "default", "async", "await", "import", "export", "from",
  "static", "get", "set", "delete", "void", "yield", "with",
]);

const LITERALS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_$][\w$]*)/g;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Tiny JS tokenizer used for read-only code blocks and the editor overlay. */
export function highlightJs(code: string): string {
  let out = "";
  let last = 0;

  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out += escapeHtml(code.slice(last, index));

    const [text, comment, string, number, word] = match;
    if (comment) {
      out += `<span class="tok-com">${escapeHtml(text)}</span>`;
    } else if (string) {
      out += `<span class="tok-str">${escapeHtml(text)}</span>`;
    } else if (number) {
      out += `<span class="tok-num">${escapeHtml(text)}</span>`;
    } else if (word) {
      if (KEYWORDS.has(word)) {
        out += `<span class="tok-key">${escapeHtml(text)}</span>`;
      } else if (LITERALS.has(word)) {
        out += `<span class="tok-lit">${escapeHtml(text)}</span>`;
      } else {
        out += escapeHtml(text);
      }
    } else {
      out += escapeHtml(text);
    }
    last = index + text.length;
  }

  if (last < code.length) out += escapeHtml(code.slice(last));
  return out;
}

const SHELL_TOKEN =
  /(#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|((?<![\w-])--?[a-zA-Z][\w-]*)|(\bgit\b)/g;

/** Shell highlighter for git command examples. */
export function highlightShell(code: string): string {
  let out = "";
  let last = 0;

  for (const match of code.matchAll(SHELL_TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out += escapeHtml(code.slice(last, index));

    const [text, comment, string, flag, git] = match;
    if (comment) out += `<span class="tok-com">${escapeHtml(text)}</span>`;
    else if (string) out += `<span class="tok-str">${escapeHtml(text)}</span>`;
    else if (flag) out += `<span class="tok-num">${escapeHtml(text)}</span>`;
    else if (git) out += `<span class="tok-key">${escapeHtml(text)}</span>`;
    else out += escapeHtml(text);

    last = index + text.length;
  }

  if (last < code.length) out += escapeHtml(code.slice(last));
  return out;
}

const PYTHON_KEYWORDS = new Set([
  "and", "as", "assert", "async", "await", "break", "class", "continue",
  "def", "del", "elif", "else", "except", "finally", "for", "from",
  "global", "if", "import", "in", "is", "lambda", "nonlocal", "not",
  "or", "pass", "raise", "return", "try", "while", "with", "yield",
  "match", "case",
]);

const PYTHON_LITERALS = new Set(["False", "None", "True"]);

const PYTHON_TOKEN =
  /(#[^\n]*)|((?:[furbFURB]{0,2})(?:"""[\s\S]*?"""|'''[\s\S]*?'''|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"))|(@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|(\b(?:0[xXoObB][\da-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?j?)\b)|([A-Za-z_]\w*)/g;

/** Tiny Python tokenizer used for read-only code blocks and the editor overlay. */
export function highlightPython(code: string): string {
  let out = "";
  let last = 0;

  for (const match of code.matchAll(PYTHON_TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out += escapeHtml(code.slice(last, index));

    const [text, comment, string, decorator, number, word] = match;
    if (comment) {
      out += `<span class="tok-com">${escapeHtml(text)}</span>`;
    } else if (string) {
      out += `<span class="tok-str">${escapeHtml(text)}</span>`;
    } else if (decorator) {
      out += `<span class="tok-lit">${escapeHtml(text)}</span>`;
    } else if (number) {
      out += `<span class="tok-num">${escapeHtml(text)}</span>`;
    } else if (word) {
      if (PYTHON_KEYWORDS.has(word)) {
        out += `<span class="tok-key">${escapeHtml(text)}</span>`;
      } else if (PYTHON_LITERALS.has(word)) {
        out += `<span class="tok-lit">${escapeHtml(text)}</span>`;
      } else {
        out += escapeHtml(text);
      }
    } else {
      out += escapeHtml(text);
    }
    last = index + text.length;
  }

  if (last < code.length) out += escapeHtml(code.slice(last));
  return out;
}

export function highlight(code: string, lang: "js" | "sh" | "py" = "js"): string {
  if (lang === "sh") return highlightShell(code);
  if (lang === "py") return highlightPython(code);
  return highlightJs(code);
}

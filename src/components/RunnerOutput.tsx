"use client";

import type { RunOutcome } from "@/lib/sandbox";
import type { CodeLang } from "@/content";
import { useTheme, type ResolvedTheme } from "@/lib/theme";

const PREVIEW_CSS_LIGHT = `
  :root { color-scheme: light; }
  body {
    margin: 0;
    padding: 14px 16px;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #1a1a18;
    background: #fffefb;
  }
  h1, h2, h3 { font-size: 15px; font-weight: 600; margin: 0 0 8px; }
  p { margin: 6px 0; }
  ul, ol { margin: 6px 0; padding-left: 20px; }
  li { margin: 2px 0; }
  li.done { color: #6d6a63; text-decoration: line-through; }
  button {
    margin: 0 6px 6px 0;
    padding: 4px 12px;
    border: 1px solid #d2cec4;
    border-radius: 6px;
    background: #f6f5f1;
    color: #1a1a18;
    font: inherit;
    font-size: 13px;
  }
  input {
    padding: 5px 9px;
    border: 1px solid #d2cec4;
    border-radius: 6px;
    background: #fff;
    color: #1a1a18;
    font: inherit;
    font-size: 13px;
  }
`;

const PREVIEW_CSS_DARK = `
  :root { color-scheme: dark; }
  body {
    margin: 0;
    padding: 14px 16px;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #eeece4;
    background: #1c1c19;
  }
  h1, h2, h3 { font-size: 15px; font-weight: 600; margin: 0 0 8px; }
  p { margin: 6px 0; }
  ul, ol { margin: 6px 0; padding-left: 20px; }
  li { margin: 2px 0; }
  li.done { color: #9d9a90; text-decoration: line-through; }
  button {
    margin: 0 6px 6px 0;
    padding: 4px 12px;
    border: 1px solid #3e3e38;
    border-radius: 6px;
    background: #141412;
    color: #eeece4;
    font: inherit;
    font-size: 13px;
  }
  input {
    padding: 5px 9px;
    border: 1px solid #3e3e38;
    border-radius: 6px;
    background: #141412;
    color: #eeece4;
    font: inherit;
    font-size: 13px;
  }
`;

function previewDocument(html: string, theme: ResolvedTheme) {
  const css = theme === "dark" ? PREVIEW_CSS_DARK : PREVIEW_CSS_LIGHT;
  return `<!doctype html><html><head><meta charset="utf-8" /><style>${css}</style></head><body>${html}</body></html>`;
}

type Props = {
  outcome: RunOutcome | null;
  running: boolean;
  emptyHint?: string;
  lang?: CodeLang;
};

export function RunnerOutput({ outcome, running, emptyHint, lang = "js" }: Props) {
  const { resolvedTheme } = useTheme();
  const hasLogs = Boolean(outcome?.logs.length);
  const hasPreview = Boolean(outcome?.html && outcome.html.trim().length > 0);

  if (!outcome && !running) {
    return (
      <div className="border-t border-white/10 px-4 py-3 font-mono text-[11px] text-white/65">
        {emptyHint ?? "console · output appears here"}
      </div>
    );
  }

  return (
    <div className="border-t border-white/10">
      <div className="flex items-center justify-between px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/65">
        <span>console</span>
        {running ? <span className="text-white/75">running…</span> : null}
      </div>

      <div className="scroll-thin max-h-56 overflow-auto px-4 pb-4 font-mono text-[12px] leading-6">
        {outcome?.error ? (
          <p className="whitespace-pre-wrap text-[#e8a396]">{outcome.error}</p>
        ) : null}

        {hasLogs
          ? outcome?.logs.map((entry, index) => (
              <p
                key={index}
                className={
                  entry.level === "error"
                    ? "whitespace-pre-wrap text-[#e8a396]"
                    : entry.level === "warn"
                      ? "whitespace-pre-wrap text-[#e3c48d]"
                      : "whitespace-pre-wrap text-[#d8d5c9]"
                }
              >
                <span className="mr-2 text-white/60">›</span>
                {entry.text}
              </p>
            ))
          : null}

        {!outcome?.error && !hasLogs ? (
          <p className="text-white/65">
            {outcome?.html
              ? "No console output."
              : outcome?.results.length
                ? "Checks ran — no console output."
                : lang === "py"
                  ? "Nothing printed yet — try print()."
                  : "Nothing logged yet — try console.log()."}
          </p>
        ) : null}
      </div>

      {hasPreview ? (
        <div className="border-t border-line bg-surface">
          <p className="px-4 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            preview
          </p>
          <iframe
            title="Rendered output"
            sandbox=""
            srcDoc={previewDocument(outcome?.html ?? "", resolvedTheme)}
            className="h-44 w-full border-0 bg-surface"
          />
        </div>
      ) : null}
    </div>
  );
}

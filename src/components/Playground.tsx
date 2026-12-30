"use client";

import { useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { RunnerOutput } from "./RunnerOutput";
import { runCode, type RunOutcome } from "@/lib/sandbox";
import type { CodeLang } from "@/content";

type Props = {
  code: string;
  caption?: string;
  lang?: CodeLang;
};

export function Playground({ code: initialCode, caption, lang = "js" }: Props) {
  const [code, setCode] = useState(initialCode);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);

  async function run() {
    setRunning(true);
    const result = await runCode({ lang, code });
    setOutcome(result);
    setRunning(false);
  }

  function reset() {
    setCode(initialCode);
    setOutcome(null);
  }

  return (
    <section className="mt-8">
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          Try it
        </h2>
        <p className="text-xs text-muted">{caption ?? "Edit and run — nothing to install."}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-line-strong/70 bg-code focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
          <span className="font-mono text-[11px] text-muted">
            {lang === "py" ? "main.py" : "main.js"}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={reset}
              className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={run}
              disabled={running}
              className="rounded-md bg-ink px-3 py-1 text-xs font-medium text-paper transition-colors hover:bg-accent disabled:opacity-60"
            >
              {running ? "Running…" : "Run ▸"}
            </button>
          </div>
        </div>

        <CodeEditor
          value={code}
          onChange={setCode}
          height={240}
          label="Lesson playground"
          lang={lang}
        />
        <RunnerOutput outcome={outcome} running={running} lang={lang} />
      </div>
    </section>
  );
}

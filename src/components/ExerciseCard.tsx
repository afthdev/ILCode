"use client";

import { useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { RunnerOutput } from "./RunnerOutput";
import { Inline, Paragraphs } from "./Inline";
import { CodeBlock } from "./CodeBlock";
import { useProgress } from "@/lib/progress";
import { runCode, type RunOutcome } from "@/lib/sandbox";
import type { Exercise } from "@/content";

type Mode = "run" | "check";

export function ExerciseCard({ exercise, index }: { exercise: Exercise; index: number }) {
  const { isSolved, markSolved } = useProgress();
  const solved = isSolved(exercise.id);

  const [code, setCode] = useState(exercise.starter);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<Mode>("check");
  const [hintCount, setHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);

  const starterLines = exercise.starter.split("\n").length;
  const editorHeight = Math.min(420, Math.max(190, starterLines * 22 + 28));
  const allPassed =
    !!outcome &&
    !outcome.error &&
    outcome.results.length === exercise.tests.length &&
    outcome.results.every((result) => result.pass);

  async function execute(kind: Mode) {
    setRunning(true);
    setMode(kind);
    const result = await runCode({
      code,
      exports: exercise.exports,
      tests: kind === "check" ? exercise.tests : [],
    });
    setOutcome(result);
    setRunning(false);

    if (
      kind === "check" &&
      !result.error &&
      result.results.length === exercise.tests.length &&
      result.results.every((test) => test.pass)
    ) {
      markSolved(exercise.id);
    }
  }

  async function copySolution() {
    try {
      await navigator.clipboard.writeText(exercise.solution);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard can be blocked; the code is visible anyway
    }
  }

  return (
    <section
      id={exercise.id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink font-mono text-[11px] text-paper">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Exercise</p>
            <h3 className="text-[15px] font-semibold leading-tight">{exercise.title}</h3>
          </div>
        </div>
        {solved ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-good-soft px-2.5 py-1 text-[11px] font-medium text-good">
            <span aria-hidden>✓</span> Solved
          </span>
        ) : null}
      </header>

      <div className="px-4 py-5 sm:px-5">
        <div className="text-[14px] leading-6 text-muted">
          <Paragraphs text={exercise.task} />
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-line-strong/70 bg-code">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
            <span className="font-mono text-[11px] text-muted">exercise.js</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHintCount((count) => Math.min(count + 1, exercise.hints.length))}
                disabled={hintCount >= exercise.hints.length}
                className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink disabled:opacity-40"
              >
                Hint {hintCount}/{exercise.hints.length}
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((value) => !value)}
                className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink"
              >
                {showSolution ? "Hide solution" : "Solution"}
              </button>
              <button
                type="button"
                onClick={() => execute("run")}
                disabled={running}
                className="rounded-md border border-line-strong bg-surface px-2.5 py-1 text-xs text-ink transition-colors hover:border-ink disabled:opacity-50"
              >
                Run
              </button>
              <button
                type="button"
                onClick={() => execute("check")}
                disabled={running}
                className="rounded-md bg-ink px-3 py-1 text-xs font-medium text-paper transition-colors hover:bg-accent disabled:opacity-60"
              >
                {running && mode === "check" ? "Checking…" : "Check answer"}
              </button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            height={editorHeight}
            label={`Editor for ${exercise.title}`}
          />
          <RunnerOutput
            outcome={outcome}
            running={running}
            emptyHint="console · run your code or check the answer"
          />
        </div>

        {outcome && !outcome.error && outcome.results.length > 0 ? (
          <div className="mt-3">
            <ul className="space-y-1.5">
              {exercise.tests.map((test) => {
                const result = outcome.results.find((item) => item.id === test.id);
                if (!result) return null;
                return (
                  <li key={test.id} className="flex items-start gap-2.5 text-[13px]">
                    <span
                      className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] ${
                        result.pass
                          ? "bg-good-soft text-good"
                          : "bg-bad-soft text-bad"
                      }`}
                      aria-hidden
                    >
                      {result.pass ? "✓" : "✕"}
                    </span>
                    <span className={result.pass ? "text-muted" : "text-ink"}>
                      {test.label}
                      {!result.pass && result.message ? (
                        <span className="mt-0.5 block font-mono text-[11.5px] text-bad">
                          {result.message}
                        </span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>

            <p
              className={`mt-3 rounded-lg px-3 py-2 text-[12.5px] ${
                allPassed ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
              }`}
            >
              {allPassed
                ? "All checks passed. That one is done."
                : `${outcome.results.filter((result) => result.pass).length} of ${exercise.tests.length} checks passed — read the messages and try again.`}
            </p>
          </div>
        ) : null}

        {hintCount > 0 ? (
          <div className="pop mt-4 rounded-xl border border-line bg-paper px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Hints</p>
            <ol className="mt-2 space-y-2">
              {exercise.hints.slice(0, hintCount).map((hint, hintIndex) => (
                <li key={hintIndex} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                  <span className="font-mono text-[11px] text-muted">
                    {hintIndex + 1}.
                  </span>
                  <span>
                    <Inline text={hint} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {showSolution ? (
          <div className="pop mt-4 overflow-hidden rounded-xl border border-line">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper px-4 py-2">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Solution</p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={copySolution}
                  className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => setCode(exercise.solution)}
                  className="rounded-md border border-line-strong bg-surface px-2.5 py-1 text-xs text-ink transition-colors hover:border-ink"
                >
                  Load into editor
                </button>
              </div>
            </div>
            <CodeBlock code={exercise.solution} flush />
            <p className="border-t border-line bg-paper px-4 py-2.5 text-[12px] text-muted">
              Read it once, then close it and write it from memory — that is where the
              learning sticks.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

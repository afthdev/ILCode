"use client";

import { useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { RunnerOutput } from "./RunnerOutput";
import { Inline, Paragraphs } from "./Inline";
import { CodeBlock } from "./CodeBlock";
import { useProgress } from "@/lib/progress";
import { runCode, type RunOutcome } from "@/lib/sandbox";
import { commandMatches } from "@/lib/gitCheck";
import { isCodeExercise, type CodeLang, type Exercise } from "@/content";

type Mode = "run" | "check";

export function ExerciseCard({
  exercise,
  index,
  defaultLang = "js",
}: {
  exercise: Exercise;
  index: number;
  defaultLang?: CodeLang;
}) {
  const { isSolved, markSolved } = useProgress();
  const solved = isSolved(exercise.id);

  const codeExercise = isCodeExercise(exercise) ? exercise : null;
  const commandExercise = isCodeExercise(exercise) ? null : exercise;
  const codeLang: CodeLang = codeExercise?.lang ?? defaultLang;

  const [source, setSource] = useState(codeExercise?.starter ?? "");
  const [command, setCommand] = useState("");
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<Mode>("check");
  const [attempt, setAttempt] = useState<string | null>(null);
  const [commandStatus, setCommandStatus] = useState<"pass" | "fail" | null>(null);
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);
  const [hintCount, setHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [copied, setCopied] = useState(false);

  const editorHeight = codeExercise
    ? Math.min(420, Math.max(190, codeExercise.starter.split("\n").length * 22 + 28))
    : 0;

  const allPassed =
    Boolean(codeExercise) &&
    !!outcome &&
    !outcome.error &&
    outcome.results.length === (codeExercise?.tests.length ?? 0) &&
    outcome.results.every((result) => result.pass);

  async function execute(kind: Mode) {
    if (!codeExercise) return;
    setRunning(true);
    setMode(kind);
    const result = await runCode({
      lang: codeLang,
      code: source,
      exports: codeExercise.exports,
      tests: kind === "check" ? codeExercise.tests : [],
    });
    setOutcome(result);
    setRunning(false);

    if (
      kind === "check" &&
      !result.error &&
      result.results.length === codeExercise.tests.length &&
      result.results.every((test) => test.pass)
    ) {
      markSolved(exercise.id);
    }
  }

  function checkCommand() {
    if (!commandExercise) return;
    const value = command.trim();

    if (!value) {
      setAttempt("");
      setCommandStatus("fail");
      setCommandFeedback("Type a command first.");
      return;
    }

    setAttempt(value);

    if (commandMatches(value, commandExercise.accept)) {
      setCommandStatus("pass");
      setCommandFeedback(null);
      setCommand("");
      markSolved(exercise.id);
    } else {
      setCommandStatus("fail");
      setCommandFeedback("Not quite — check the command and its flags.");
    }
  }

  async function copySolution() {
    try {
      await navigator.clipboard.writeText(exercise.solution);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard can be blocked; the solution is visible anyway
    }
  }

  function useSolution() {
    if (codeExercise) {
      setSource(exercise.solution);
    } else {
      setCommand(exercise.solution);
    }
  }

  const hintButton = (
    <button
      type="button"
      onClick={() => setHintCount((count) => Math.min(count + 1, exercise.hints.length))}
      disabled={hintCount >= exercise.hints.length}
      className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink disabled:opacity-40"
    >
      Hint {hintCount}/{exercise.hints.length}
    </button>
  );

  const solutionButton = (
    <button
      type="button"
      onClick={() => setShowSolution((value) => !value)}
      className="rounded-md px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink"
    >
      {showSolution ? "Hide solution" : "Solution"}
    </button>
  );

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

        {commandExercise ? (
          <div className="mt-4 overflow-hidden rounded-xl border border-line-strong/70 bg-code focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
              <span className="font-mono text-[11px] text-muted">terminal</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {hintButton}
                {solutionButton}
                <button
                  type="button"
                  onClick={checkCommand}
                  className="rounded-md bg-ink px-3 py-1 text-xs font-medium text-paper transition-colors hover:bg-accent"
                >
                  Check answer
                </button>
              </div>
            </div>

            <div className="px-4 py-4 font-mono text-[13px] leading-6">
              {attempt !== null ? (
                <p className="text-white/65">
                  <span className="mr-1 text-[#a9c7a0]">$</span>
                  {attempt}
                </p>
              ) : null}

              <div role="status" aria-live="polite">
                {commandStatus === "pass" ? (
                  <div className="mb-2">
                    <p className="text-[#a9c7a0]">✓ command accepted</p>
                    {commandExercise.result ? (
                      <pre className="mt-1 whitespace-pre-wrap text-white/70">
                        {commandExercise.result}
                      </pre>
                    ) : null}
                  </div>
                ) : null}

                {commandStatus === "fail" ? (
                  <p className="mb-2 text-[#e8a396]">{commandFeedback}</p>
                ) : null}
              </div>

              <div className="-mx-2 flex items-center gap-2 rounded-lg px-2 py-1 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-code">
                <label htmlFor={`${exercise.id}-command`} className="text-[#a9c7a0]">
                  $
                </label>
                <input
                  id={`${exercise.id}-command`}
                  value={command}
                  onChange={(event) => setCommand(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      checkCommand();
                    }
                  }}
                  placeholder="type a command"
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent font-mono text-base text-code-ink outline-none placeholder:text-white/60 sm:text-[13px]"
                />
                <kbd className="hidden rounded border border-white/20 px-1.5 py-0.5 text-[10px] text-white/60 sm:block">
                  ↵
                </kbd>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-line-strong/70 bg-code focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
              <span className="font-mono text-[11px] text-muted">
                {codeLang === "py" ? "exercise.py" : "exercise.js"}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {hintButton}
                {solutionButton}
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
              value={source}
              onChange={setSource}
              height={editorHeight}
              label={`Editor for ${exercise.title}`}
              lang={codeLang}
            />
            <RunnerOutput
              outcome={outcome}
              running={running}
              lang={codeLang}
              emptyHint="console · run your code or check the answer"
            />
          </div>
        )}

        {codeExercise && outcome && !outcome.error && outcome.results.length > 0 ? (
          <div className="mt-3">
            <ul className="space-y-1.5">
              {codeExercise.tests.map((test) => {
                const result = outcome.results.find((item) => item.id === test.id);
                if (!result) return null;
                return (
                  <li key={test.id} className="flex items-start gap-2.5 text-[13px]">
                    <span
                      className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] ${
                        result.pass ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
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
              role="status"
              aria-live="polite"
              className={`mt-3 rounded-lg px-3 py-2 text-[12.5px] ${
                allPassed ? "bg-good-soft text-good" : "bg-bad-soft text-bad"
              }`}
            >
              {allPassed
                ? "All checks passed. That one is done."
                : `${outcome.results.filter((result) => result.pass).length} of ${codeExercise.tests.length} checks passed — read the messages and try again.`}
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
                  onClick={useSolution}
                  className="rounded-md border border-line-strong bg-surface px-2.5 py-1 text-xs text-ink transition-colors hover:border-ink"
                >
                  {codeExercise ? "Load into editor" : "Use this command"}
                </button>
              </div>
            </div>
            <CodeBlock
              code={exercise.solution}
              lang={codeExercise ? codeLang : "sh"}
              flush
            />
            <p className="border-t border-line bg-paper px-4 py-2.5 text-[12px] text-muted">
              Read it once, then close it and do it from memory — that is where the
              learning sticks.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

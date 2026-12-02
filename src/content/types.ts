export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "code"; code: string; caption?: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "note"; tone?: "tip" | "warn"; text: string };

export type Test = { id: string; label: string; code: string };

export type Exercise = {
  id: string;
  title: string;
  task: string;
  starter: string;
  hints: string[];
  solution: string;
  /** Names the tests can read from the learner's code. */
  exports: string[];
  tests: Test[];
};

export type ModuleId =
  | "basics"
  | "data"
  | "browser"
  | "advanced"
  | "async"
  | "projects";

export type Lesson = {
  slug: string;
  module: ModuleId;
  title: string;
  summary: string;
  minutes: number;
  blocks: Block[];
  playground?: { code: string; caption?: string };
  exercises: Exercise[];
};

export const MODULES: { id: ModuleId; label: string; blurb: string }[] = [
  { id: "basics", label: "Basics", blurb: "Variables, values and control flow" },
  { id: "data", label: "Functions & data", blurb: "Functions, arrays, objects" },
  { id: "browser", label: "The browser", blurb: "DOM, events and forms" },
  { id: "advanced", label: "Advanced", blurb: "Closures, classes, modules, errors" },
  { id: "async", label: "Async", blurb: "Promises, async/await, fetch" },
  { id: "projects", label: "Projects", blurb: "Four small apps, built for real" },
];

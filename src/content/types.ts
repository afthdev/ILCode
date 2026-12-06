export type CodeLang = "js" | "py";

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "code"; code: string; caption?: string; lang?: "js" | "sh" | "py" }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "note"; tone?: "tip" | "warn"; text: string };

export type Test = { id: string; label: string; code: string };

export type BaseExercise = {
  id: string;
  title: string;
  task: string;
  hints: string[];
  solution: string;
};

/** An exercise the learner solves by writing JavaScript or Python in the editor. */
export type CodeExercise = BaseExercise & {
  lang?: CodeLang;
  starter: string;
  exports: string[];
  tests: Test[];
};

/** An exercise the learner solves by typing a command in the terminal. */
export type CommandExercise = BaseExercise & {
  accept: string[];
  result?: string;
};

export type Exercise = CodeExercise | CommandExercise;

export function isCodeExercise(exercise: Exercise): exercise is CodeExercise {
  return "tests" in exercise;
}

export type Module = { id: string; label: string; blurb: string };

export type Lesson = {
  slug: string;
  module: string;
  title: string;
  summary: string;
  minutes: number;
  blocks: Block[];
  playground?: { code: string; caption?: string; lang?: CodeLang };
  exercises: Exercise[];
};

export type Topic = {
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  description: string;
  modules: Module[];
  lessons: Lesson[];
  note?: string;
};

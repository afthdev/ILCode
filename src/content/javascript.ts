import type { Lesson, Module } from "./types";
import { basicsLessons } from "./basics";
import { dataLessons } from "./functions";
import { browserLessons } from "./browser";
import { advancedLessons } from "./advanced";
import { asyncLessons } from "./async";
import { projectLessons } from "./projects";

export const javascriptModules: Module[] = [
  { id: "basics", label: "Basics", blurb: "Variables, values and control flow" },
  { id: "data", label: "Functions & data", blurb: "Functions, arrays, objects" },
  { id: "browser", label: "The browser", blurb: "DOM, events and forms" },
  { id: "advanced", label: "Advanced", blurb: "Closures, classes, modules, errors" },
  { id: "async", label: "Async", blurb: "Promises, async/await, fetch" },
  { id: "projects", label: "Projects", blurb: "Four small apps, built for real" },
];

export const javascriptLessons: Lesson[] = [
  ...basicsLessons,
  ...dataLessons,
  ...browserLessons,
  ...advancedLessons,
  ...asyncLessons,
  ...projectLessons,
];

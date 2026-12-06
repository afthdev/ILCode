import type { Lesson, Module } from "./types";
import { pyBasicsLessons } from "./pyBasics";
import { pyCollectionsLessons } from "./pyCollections";
import { pyFunctionsLessons } from "./pyFunctions";
import { pyOopLessons } from "./pyOop";
import { pyHeroLessons } from "./pyHero";
import { pyProjectLessons } from "./pyProjects";

export const pythonModules: Module[] = [
  {
    id: "py-basics",
    label: "Zero: Foundations",
    blurb: "Variables, f-strings, slicing, conditionals, and loops",
  },
  {
    id: "py-collections",
    label: "Data structures",
    blurb: "Lists, tuples, dicts, sets, and comprehensions",
  },
  {
    id: "py-functions",
    label: "Functions & decorators",
    blurb: "Parameters, *args/**kwargs, lambdas, closures, and @decorators",
  },
  {
    id: "py-oop",
    label: "Object-oriented Python",
    blurb: "Classes, @property, inheritance, dunders, and @dataclass",
  },
  {
    id: "py-hero",
    label: "Hero: Internals & async",
    blurb: "Exceptions, context managers, generators, stdlib, and asyncio",
  },
  {
    id: "projects",
    label: "Projects",
    blurb: "Three Python projects, from CLI logic to streaming pipelines",
  },
];

export const pythonLessons: Lesson[] = [
  ...pyBasicsLessons,
  ...pyCollectionsLessons,
  ...pyFunctionsLessons,
  ...pyOopLessons,
  ...pyHeroLessons,
  ...pyProjectLessons,
];

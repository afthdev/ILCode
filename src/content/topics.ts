import type { Lesson, Topic } from "./types";
import { javascriptLessons, javascriptModules } from "./javascript";
import { pythonLessons, pythonModules } from "./python";
import { gitLessons, gitModules } from "./git";

export const topics: Topic[] = [
  {
    slug: "javascript",
    name: "JavaScript",
    kicker: "Language",
    tagline: "From your first variable to a working weather app.",
    description:
      "The language of the browser, in the order it makes sense. Short lessons, a live editor on every page, and checks that tell you when you got it right.",
    modules: javascriptModules,
    lessons: javascriptLessons,
  },
  {
    slug: "python",
    name: "Python",
    kicker: "Language",
    tagline: "Zero to Hero: from print() to OOP, generators, and async pipelines.",
    description:
      "Python from zero to hero. Clean syntax, data structures, comprehensions, decorators, classes, generators, async/await, and real projects — checked right in your browser.",
    modules: pythonModules,
    lessons: pythonLessons,
  },
  {
    slug: "git",
    name: "Git",
    kicker: "Version control",
    tagline: "The command line, from git init to a clean merge.",
    description:
      "The handful of commands real projects use every day: status, add, commit, branch, merge, undo, push. Practised in a terminal, one command at a time.",
    note: "This topic is about the git command line only. GitHub is a hosting service built on top of Git — nothing here needs an account, a website, or a single click.",
    modules: gitModules,
    lessons: gitLessons,
  },
];

export const allLessons: Lesson[] = topics.flatMap((topic) => topic.lessons);
export const allExercises = allLessons.flatMap((lesson) => lesson.exercises);

export function getTopic(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}

export function findLesson(
  topicSlug: string,
  lessonSlug: string,
): Lesson | undefined {
  return getTopic(topicSlug)?.lessons.find((lesson) => lesson.slug === lessonSlug);
}

export function lessonNeighbours(topic: Topic, lessonSlug: string) {
  const index = topic.lessons.findIndex((lesson) => lesson.slug === lessonSlug);
  if (index === -1) return {};
  return {
    previous: topic.lessons[index - 1],
    next: topic.lessons[index + 1],
  };
}

export function topicStats(topic: Topic) {
  const projects = topic.lessons.filter((lesson) => lesson.module === "projects");
  return {
    lessons: topic.lessons.length,
    coreLessons: topic.lessons.length - projects.length,
    projects: projects.length,
    exercises: topic.lessons.reduce(
      (total, lesson) => total + lesson.exercises.length,
      0,
    ),
    minutes: topic.lessons.reduce((total, lesson) => total + lesson.minutes, 0),
  };
}

export const courseStats = {
  topics: topics.length,
  lessons: allLessons.length,
  projects: allLessons.filter((lesson) => lesson.module === "projects").length,
  exercises: allExercises.length,
  minutes: allLessons.reduce((total, lesson) => total + lesson.minutes, 0),
};

"use client";

import { useRef } from "react";
import { highlight } from "@/lib/highlight";
import type { CodeLang } from "@/content";

type Props = {
  value: string;
  onChange: (value: string) => void;
  height?: number;
  label?: string;
  lang?: CodeLang;
};

export function CodeEditor({
  value,
  onChange,
  height = 240,
  label = "Code editor",
  lang = "js",
}: Props) {
  const preRef = useRef<HTMLPreElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  function syncScroll() {
    const area = areaRef.current;
    const pre = preRef.current;
    if (!area || !pre) return;
    pre.scrollTop = area.scrollTop;
    pre.scrollLeft = area.scrollLeft;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const area = event.currentTarget;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const indent = lang === "py" ? "    " : "  ";
    const next = value.slice(0, start) + indent + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      area.selectionStart = start + indent.length;
      area.selectionEnd = start + indent.length;
    });
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-code" style={{ height }}>
      <pre
        ref={preRef}
        aria-hidden="true"
        className="editor-pre pointer-events-none absolute inset-0 m-0 overflow-hidden text-code-ink"
      >
        <code dangerouslySetInnerHTML={{ __html: highlight(value + "\n", lang) }} />
      </pre>
      <textarea
        ref={areaRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onScroll={syncScroll}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        aria-label={label}
        className="editor-textarea scroll-thin absolute inset-0 h-full w-full resize-none overflow-auto border-0 bg-transparent text-transparent caret-[#efe9d8] outline-none"
      />
    </div>
  );
}

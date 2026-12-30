"use client";

import { useCallback, useEffect, useId, useRef } from "react";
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
  const hintId = useId();
  const preRef = useRef<HTMLPreElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const syncScroll = useCallback(() => {
    const area = areaRef.current;
    const pre = preRef.current;
    if (!area || !pre) return;
    pre.scrollTop = area.scrollTop;
    pre.scrollLeft = area.scrollLeft;
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(syncScroll);
    return () => cancelAnimationFrame(frame);
  }, [value, syncScroll]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
      return;
    }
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
      syncScroll();
    });
  }

  return (
    <div className="rounded-xl bg-code focus-within:ring-2 focus-within:ring-accent focus-within:ring-inset">
      <div
        className="relative max-h-[260px] overflow-hidden sm:max-h-none"
        style={{ height }}
      >
        <pre
          ref={preRef}
          aria-hidden="true"
          className="editor-pre pointer-events-none absolute inset-0 m-0 overflow-auto text-code-ink"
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
          aria-describedby={hintId}
          className="editor-textarea scroll-thin absolute inset-0 h-full w-full resize-none overflow-auto border-0 bg-transparent text-transparent caret-[#efe9d8] outline-none"
        />
      </div>
      <div
        id={hintId}
        className="flex items-center justify-end border-t border-white/10 px-4 py-1 font-mono text-[10px] text-white/60"
      >
        Tab to indent · Esc to exit editor
      </div>
    </div>
  );
}

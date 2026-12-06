import { highlight } from "@/lib/highlight";

export function CodeBlock({
  code,
  caption,
  lang = "js",
  flush = false,
}: {
  code: string;
  caption?: string;
  lang?: "js" | "sh" | "py";
  flush?: boolean;
}) {
  return (
    <figure
      className={
        flush
          ? "overflow-hidden bg-code"
          : "mt-5 overflow-hidden rounded-xl border border-transparent bg-code shadow-[0_18px_40px_-32px_rgba(20,20,18,0.7)] dark:border-white/10"
      }
    >
      {caption ? (
        <figcaption className="border-b border-white/10 px-4 py-2 font-mono text-[11px] text-white/45">
          {caption}
        </figcaption>
      ) : null}
      <pre className="editor-pre scroll-thin overflow-x-auto text-code-ink">
        <code dangerouslySetInnerHTML={{ __html: highlight(code, lang) }} />
      </pre>
    </figure>
  );
}

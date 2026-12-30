import type { ReactNode } from "react";

/** Renders the tiny inline markdown used by lesson content: **bold** and `code`. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={index}
              className="break-words [overflow-wrap:anywhere] rounded-[5px] border border-line bg-ink/[0.04] px-1.5 py-[1px] font-mono text-[0.85em] text-ink"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={index} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

type List = { ordered: boolean; items: string[] };

function ListBlock({ list, keyPrefix }: { list: List; keyPrefix: string }) {
  if (list.ordered) {
    return (
      <ol className="mt-3 space-y-1.5">
        {list.items.map((item, index) => (
          <li key={index} className="flex gap-2.5 text-[14px] leading-6">
            <span className="pt-0.5 font-mono text-[11px] text-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <Inline text={item} />
            </span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className="mt-3 space-y-1.5">
      {list.items.map((item, index) => (
        <li key={`${keyPrefix}-${index}`} className="flex gap-2.5 text-[14px] leading-6">
          <span
            aria-hidden
            className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-line-strong"
          />
          <span>
            <Inline text={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Renders short task text: paragraphs, `-` bullets and `1.` steps. */
export function Paragraphs({ text }: { text: string }): ReactNode {
  const blocks: ReactNode[] = [];
  let list: List | null = null;
  let key = 0;

  function flush() {
    if (!list) return;
    blocks.push(<ListBlock key={`list-${key++}`} list={list} keyPrefix={`i-${key}`} />);
    list = null;
  }

  for (const raw of text.split("\n")) {
    const line = raw.trim();

    if (!line) {
      flush();
      continue;
    }

    const bullet = line.match(/^[-*]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);

    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }

    flush();
    blocks.push(
      <p key={`p-${key++}`} className="mt-4 first:mt-0">
        <Inline text={raw} />
      </p>,
    );
  }

  flush();
  return <>{blocks}</>;
}

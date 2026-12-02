"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/lib/progress";

const LINKS = [
  { href: "/", label: "Curriculum" },
  { href: "/projects", label: "Projects" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { solvedCount, totalCount } = useProgress();
  const percent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2 sm:gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[11px] font-semibold text-paper transition-colors group-hover:bg-accent">
            js
          </span>
          <span className="font-mono text-[14.5px] tracking-tight">
            vanilla<span className="text-muted">.js</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          {LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                  active
                    ? "bg-ink/[0.06] font-medium text-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 text-[12px] text-muted sm:flex">
          <span className="font-mono">
            {`${solvedCount}/${totalCount}`}
          </span>
          <span
            className="h-1 w-20 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Course progress"
          >
            <span
              className="block h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </span>
        </div>
      </div>
    </header>
  );
}

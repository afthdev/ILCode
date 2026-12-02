import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ProgressProvider } from "@/lib/progress";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Vanilla.js — Learn JavaScript in the browser",
  description:
    "A zero-to-hero JavaScript course: short lessons, a real code editor, auto-checked exercises and four projects. No setup, no accounts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col">
        <ProgressProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <footer className="mt-20 border-t border-line">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-mono text-ink">vanilla.js</span> — a course
                with no build step and no account.
              </p>
              <Link href="/" className="transition-colors hover:text-ink">
                Back to the curriculum
              </Link>
            </div>
          </footer>
        </ProgressProvider>
      </body>
    </html>
  );
}

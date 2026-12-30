import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { ProgressProvider } from "@/lib/progress";
import { DrawerProvider } from "@/components/Drawer";
import { AuthProvider } from "@/lib/auth";
import { LoginDialog } from "@/components/LoginDialog";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "ILCode — learn to code in the browser",
  description:
    "Short, hands-on lessons in JavaScript, Python and Git. A real editor, a terminal and checks that tell you when it is right. No setup, no account.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning className="h-full">
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <ProgressProvider>
            <AuthProvider>
              <DrawerProvider>
                <SiteHeader />
                <main className="flex-1">{children}</main>
                <footer className="mt-20 border-t border-line pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
                  <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="space-y-1">
                      <p className="text-sm text-muted">
                        <span className="font-mono text-ink">ILCode</span> — learn to code
                        in the browser. Progress stays on this device.
                      </p>
                      <p className="font-mono text-[11px] tracking-[0.02em] text-muted">
                        Crafted by afthdev.ai
                      </p>
                    </div>
                    <nav className="flex flex-wrap items-center gap-5 text-sm text-muted" aria-label="Footer">
                      <Link href="/topics/javascript" className="transition-colors hover:text-ink">
                        JavaScript
                      </Link>
                      <Link href="/topics/python" className="transition-colors hover:text-ink">
                        Python
                      </Link>
                      <Link href="/topics/git" className="transition-colors hover:text-ink">
                        Git
                      </Link>
                      <Link href="/settings" className="transition-colors hover:text-ink">
                        Settings
                      </Link>
                      <Link href="/" className="transition-colors hover:text-ink">
                        Home
                      </Link>
                    </nav>
                  </div>
                </footer>
              </DrawerProvider>
              <LoginDialog />
            </AuthProvider>
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

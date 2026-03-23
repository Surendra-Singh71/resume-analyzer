"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { FileText, LayoutDashboard, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isResults = pathname === "/results" || pathname.startsWith("/results/");

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-border/70 bg-background/40 backdrop-blur lg:block">
          <div className="flex h-full flex-col px-6 py-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted/50 border border-border/70">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-5">
                    AI Resume Analyzer
                  </div>
                  <div className="text-xs text-muted/80">
                    ATS-grade insights
                  </div>
                </div>
              </div>
              <ThemeToggle />
            </div>

            <nav className="mt-8 flex flex-col gap-2">
              <Link
                href="/dashboard"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  isDashboard
                    ? "bg-foreground text-background"
                    : "text-foreground/80 hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <LayoutDashboard className="h-4 w-4" />
                Analyze
              </Link>
              <Link
                href="/results"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  isResults
                    ? "bg-foreground text-background"
                    : "text-foreground/80 hover:bg-muted/50 hover:text-foreground",
                )}
              >
                <FileText className="h-4 w-4" />
                Results
              </Link>
            </nav>

            <div className="mt-auto rounded-2xl border border-border/70 bg-muted/30 p-4">
              <div className="text-xs text-foreground/70">Tip</div>
              <div className="mt-1 text-sm font-medium">
                Paste a job description for sharper matching.
              </div>
            </div>
          </div>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 border-b border-border/70 bg-background/70 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-6 py-4">
              <div className="flex items-center gap-2 lg:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-muted/50 border border-border/70">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-4">
                    AI Resume Analyzer
                  </div>
                  <div className="text-xs text-foreground/70">
                    Dashboard
                  </div>
                </div>
              </div>
              <ThemeToggle />
            </div>
          </header>

          <main className="flex-1 px-4 py-8 lg:px-10 lg:py-10">
            <div className="mx-auto w-full max-w-5xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}


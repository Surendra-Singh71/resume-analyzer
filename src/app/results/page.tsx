"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getAnalysisById, loadHistory } from "@/lib/history";
import type { AnalysisResult } from "@/lib/analysis-types";

function EmptyState({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>No analysis found</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-foreground/70">
          Upload a resume and run analysis from the dashboard.
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/40 px-4 py-2 text-sm font-medium hover:bg-muted/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </button>
      </CardContent>
    </Card>
  );
}

function formatSummary(summary: string) {
  // Keep it readable if the model returns long lines.
  return summary.split(/\n+/g).map((s) => s.trim()).filter(Boolean).join("\n\n");
}

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [analysis, setAnalysis] = React.useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const rid = searchParams.get("rid");

    try {
      if (rid) {
        const item = getAnalysisById(rid);
        setAnalysis(item?.analysis ?? null);
      } else {
        const history = loadHistory();
        setAnalysis(history[0]?.analysis ?? null);
      }
    } catch {
      toast.error("Failed to load analysis result.");
    } finally {
      setIsLoading(false);
    }
  }, [searchParams]);

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Loading results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-8 w-56 rounded-xl bg-muted/70 animate-pulse" />
              <div className="h-3 w-full rounded-full bg-muted/70 animate-pulse" />
              <div className="h-3 w-4/5 rounded-full bg-muted/70 animate-pulse" />
              <div className="h-24 w-full rounded-2xl bg-muted/70 animate-pulse" />
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  if (!analysis) {
    return (
      <AppShell>
        <EmptyState onBack={() => router.push("/dashboard")} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              ATS Results
            </h1>
            <p className="mt-1 text-sm text-foreground/70">
              Structured JSON output rendered in a clean dashboard layout.
            </p>
          </div>
          <Badge className="rounded-xl">0-100 scoring</Badge>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="grid gap-6 lg:grid-cols-5"
        >
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Resume Score</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm text-foreground/70">Score</div>
                  <div className="text-3xl font-semibold">{analysis.score}</div>
                </div>
                <Progress value={analysis.score} />
                <div className="text-xs text-foreground/70">
                  ATS compatibility based on formatting, keyword usage, and clarity.
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Job match percentage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm text-foreground/70">Match</div>
                  <div className="text-3xl font-semibold">
                    {analysis.job_match}%
                  </div>
                </div>
                <Progress value={analysis.job_match} />
                <div className="text-xs text-foreground/70">
                  Keyword alignment vs the job description you provided.
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-sm leading-7 text-foreground/80">
                  {formatSummary(analysis.summary)}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Skills extracted</CardTitle>
              </CardHeader>
              <CardContent>
                {analysis.skills.length === 0 ? (
                  <div className="text-sm text-foreground/70">
                    No skills detected. Try adding a job description for better keyword matching.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {analysis.skills.map((s) => (
                      <Badge key={s} className="rounded-xl">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Missing skills</CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.missing_skills.length === 0 ? (
                <div className="text-sm text-foreground/70">
                  Nice! No missing skills detected for the provided job description.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_skills.map((s) => (
                    <Badge key={s} className="rounded-xl border border-red-500/30">
                      {s}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Suggestions</CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.suggestions.length === 0 ? (
                <div className="text-sm text-foreground/70">
                  No suggestions generated.
                </div>
              ) : (
                <ul className="space-y-2">
                  {analysis.suggestions.map((s, idx) => (
                    <li
                      key={`${idx}-${s}`}
                      className="text-sm leading-6 text-foreground/80"
                    >
                      <span className="font-medium text-foreground/70">• </span>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 text-sm text-foreground/70">
          Want another run?{" "}
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="font-medium text-foreground underline"
          >
            Analyze a new resume
          </button>
          .
        </div>
      </div>
    </AppShell>
  );
}

export default function ResultsPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen" />}>
      <ResultsContent />
    </React.Suspense>
  );
}


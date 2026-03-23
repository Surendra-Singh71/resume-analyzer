"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { FileUp, Sparkles } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { analyzeResumeApi } from "@/lib/api-client";
import type { AnalysisHistoryItem } from "@/lib/analysis-types";
import { loadHistory, saveAnalysisToHistory } from "@/lib/history";

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export default function DashboardPage() {
  const router = useRouter();
  const [jobDescription, setJobDescription] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [history, setHistory] = React.useState<AnalysisHistoryItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);

  React.useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const onDrop = React.useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    setSelectedFile(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: { "application/pdf": [".pdf"] },
  });

  async function onAnalyze() {
    if (!selectedFile) {
      toast.error("Please upload a PDF resume first.");
      return;
    }

    const jd = jobDescription.trim();
    setIsAnalyzing(true);

    try {
      const result = await analyzeResumeApi({
        file: selectedFile,
        jobDescription: jd ? jd : undefined,
      });

      const id = crypto.randomUUID?.() ?? `rid-${Date.now()}`;
      saveAnalysisToHistory({ id, analysis: result });
      setHistory(loadHistory());

      toast.success("Resume analyzed successfully.");
      router.push(`/results?rid=${encodeURIComponent(id)}`);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Analysis failed.";
      const normalized = message.toLowerCase();
      if (normalized.includes("gemini_api_key")) {
        toast.error(
          "Missing `GEMINI_API_KEY`. Create a `.env.local` file in the project root with `GEMINI_API_KEY=\"...\"` (and restart `npm run dev`).",
        );
      } else {
        toast.error(message);
      }
    } finally {
      setIsAnalyzing(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Analyze your resume
            </h1>
            <p className="mt-1 text-sm text-foreground/70">
              Upload a PDF resume, optionally paste a job description, and get
              structured ATS results.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="rounded-xl">PDF only</Badge>
            <Badge className="rounded-xl">Gemini JSON output</Badge>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="h-4 w-4" />
                  Resume upload
                </CardTitle>
                <p className="mt-2 text-sm text-foreground/70">
                  Drag & drop your PDF or click to browse.
                </p>
              </CardHeader>
              <CardContent>
                <div
                  {...getRootProps()}
                  className={[
                    "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors",
                    isDragActive
                      ? "border-foreground/60 bg-muted/30"
                      : "border-border/70 bg-background/40 hover:bg-muted/20",
                  ].join(" ")}
                >
                  <input {...getInputProps()} />
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/40 border border-border/70">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="mt-4 text-sm font-medium">
                    {isDragActive ? "Drop the PDF to analyze" : "Upload your PDF resume"}
                  </div>
                  <div className="mt-1 text-xs text-foreground/70">
                    We extract text server-side and run ATS analysis.
                  </div>
                </div>

                <AnimatePresence>
                  {selectedFile ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 rounded-2xl border border-border/70 bg-muted/20 p-4"
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <div className="text-xs text-foreground/70">
                            Selected file
                          </div>
                          <div className="text-sm font-medium">
                            {selectedFile.name}
                          </div>
                        </div>
                        <div className="text-xs text-foreground/70">
                          {formatBytes(selectedFile.size)}
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

                <div className="mt-5">
                  <label className="text-sm font-medium" htmlFor="jobDescription">
                    Job description (optional)
                  </label>
                  <Textarea
                    id="jobDescription"
                    placeholder="Paste the job description so we can calculate job match & missing keywords..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="mt-2"
                  />
                  <div className="mt-2 text-xs text-foreground/70">
                    Tip: Include role title, responsibilities, and required skills.
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    size="lg"
                    className="rounded-2xl"
                    disabled={isAnalyzing}
                    onClick={onAnalyze}
                  >
                    {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
                  </Button>

                  <div className="flex items-center gap-2 text-xs text-foreground/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
                    <span>
                      {isAnalyzing
                        ? "Generating ATS score and suggestions"
                        : "Ready when you are"}
                    </span>
                  </div>
                </div>

                {isAnalyzing ? (
                  <div className="mt-6 space-y-4 rounded-2xl border border-border/70 bg-muted/15 p-4">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-36 w-full" />
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent analyses</CardTitle>
                <div className="mt-2 text-sm text-foreground/70">
                  Saved to your browser (local storage).
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {history.length === 0 ? (
                  <div className="rounded-2xl border border-border/70 bg-muted/15 p-4 text-sm text-foreground/70">
                    No analyses yet. Upload a resume to get started.
                  </div>
                ) : (
                  history.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="w-full rounded-2xl border border-border/70 bg-background/40 p-4 text-left transition-colors hover:bg-muted/20"
                      onClick={() => router.push(`/results?rid=${encodeURIComponent(item.id)}`)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-foreground/70">Match</div>
                          <div className="mt-1 text-lg font-semibold">
                            {item.analysis.job_match}%
                          </div>
                        </div>
                        <Badge className="rounded-xl">
                          Score {item.analysis.score}
                        </Badge>
                      </div>
                      <div className="mt-3">
                        <Progress value={item.analysis.score} />
                      </div>
                      <div className="mt-2 text-xs text-foreground/70">
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </button>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 text-sm text-foreground/70">
          <span className="font-medium text-foreground">Privacy:</span> this demo stores analysis
          history only in your local browser. Resume PDFs are parsed and analyzed server-side.
        </div>
      </div>
    </AppShell>
  );
}


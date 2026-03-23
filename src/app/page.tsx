"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "framer-motion";
import { BarChart3, FileText, ShieldCheck, Sparkles, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Zap,
    title: "Instant ATS scoring",
    description: "Get a 0-100 resume quality score and actionable improvements.",
  },
  {
    icon: FileText,
    title: "Skills extraction",
    description: "Extract skills from your resume and highlight missing keywords.",
  },
  {
    icon: BarChart3,
    title: "Job match analysis",
    description: "Paste a job description and get a job match percentage plus suggestions.",
  },
  {
    icon: ShieldCheck,
    title: "Recruiter-grade output",
    description: "AI returns structured JSON you can trust and render cleanly in the UI.",
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-muted/30 via-transparent to-transparent" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted/50 border border-border/70">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="leading-4">
            <div className="text-sm font-semibold">AI Resume Analyzer</div>
            <div className="text-xs text-foreground/70">SaaS-grade ATS insights</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge className="hidden sm:inline-flex">OpenAI-powered</Badge>
          <Link href="/dashboard">
            <Button size="sm">Analyze Resume</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 pb-20">
        <section className="mt-2 grid items-center gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2">
              <Badge>ATS score • Skills • Job match</Badge>
            </div>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              AI Resume Analyzer
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-foreground/80 sm:text-lg">
              Upload your PDF resume, optionally paste a job description, and
              get structured recruiter insights: ATS score, extracted skills,
              missing keywords, and improvements.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/dashboard">
                <Button size="lg" className="rounded-2xl">
                  Analyze Resume
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg" className="rounded-2xl">
                  Try with a sample
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-2 text-sm text-foreground/70">
              <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                JSON-first output
              </span>
              <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                Fast UI rendering
              </span>
              <span className="rounded-full border border-border/70 bg-background/60 px-3 py-1">
                Clean SaaS design
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-2 -z-10 rounded-[28px] bg-gradient-to-b from-muted/40 to-transparent blur-xl" />
            <Card className="rounded-[28px] overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">What you get</div>
                    <div className="text-xs text-foreground/70">
                      A structured ATS report
                    </div>
                  </div>
                  <Badge>0-100</Badge>
                </div>

                <div className="mt-5 grid gap-4">
                  <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="text-xs text-foreground/70">Resume Score</div>
                    <div className="mt-1 text-3xl font-semibold">88</div>
                    <div className="mt-1 text-xs text-foreground/70">
                      ATS compatibility
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="text-xs text-foreground/70">Job Match</div>
                    <div className="mt-1 text-3xl font-semibold">91%</div>
                    <div className="mt-1 text-xs text-foreground/70">
                      Keyword alignment
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["React", "TypeScript", "Node.js", "Tailwind"].map((s) => (
                      <Badge key={s}>{s}</Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-border/70 bg-background/60 p-4">
                  <div className="text-xs text-foreground/70">Next best step</div>
                  <div className="mt-1 text-sm font-medium">
                    Add missing ATS keywords and measurable impact.
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        <section className="mt-16">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Built for job seekers</h2>
              <p className="mt-1 text-sm text-foreground/70">
                Modern, clean, and actionable results in one place.
              </p>
            </div>
            <div className="hidden sm:block">
              <Badge>Drag & drop • PDF only</Badge>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {features.map((f) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-muted/40 border border-border/70">
                        <f.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{f.title}</div>
                        <div className="mt-1 text-sm leading-6 text-foreground/70">
                          {f.description}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-background/70 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 text-sm text-foreground/70">
          Ready to optimize your resume?{" "}
          <Link href="/dashboard" className="text-foreground font-medium underline">
            Analyze your PDF now
          </Link>
          .
        </div>
      </footer>
    </div>
  );
}

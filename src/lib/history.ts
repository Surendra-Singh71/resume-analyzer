"use client";

import type { AnalysisHistoryItem, AnalysisResult } from "@/lib/analysis-types";

const STORAGE_KEY = "resume-analyzer.history.v1";

export function loadHistory(): AnalysisHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AnalysisHistoryItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAnalysisToHistory(
  item: Omit<AnalysisHistoryItem, "createdAt"> & { createdAt?: string },
): void {
  if (typeof window === "undefined") return;

  const history = loadHistory();
  const createdAt = item.createdAt ?? new Date().toISOString();
  const next: AnalysisHistoryItem = {
    id: item.id,
    createdAt,
    analysis: item.analysis as AnalysisResult,
  };

  const updated = [next, ...history].slice(0, 10);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function getAnalysisById(id: string): AnalysisHistoryItem | null {
  const history = loadHistory();
  return history.find((h) => h.id === id) ?? null;
}


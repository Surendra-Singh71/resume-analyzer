import type { AnalysisResult } from "@/lib/analysis-types";

export async function analyzeResumeApi({
  file,
  jobDescription,
}: {
  file: File;
  jobDescription?: string;
}): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append("resume", file);
  if (jobDescription?.trim()) formData.append("jobDescription", jobDescription.trim());

  const res = await fetch("/api/analyze", {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data?.error ??
      data?.message ??
      `Analysis request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as AnalysisResult;
}


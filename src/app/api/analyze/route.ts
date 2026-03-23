import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { z } from "zod";

export const runtime = "nodejs";

const AnalysisOutputSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string(),
  skills: z.array(z.string()),
  missing_skills: z.array(z.string()),
  suggestions: z.array(z.string()),
  job_match: z.number().min(0).max(100),
});

function extractJson(text: string): string {
  // Handles cases like: ```json { ... } ```
  const withoutCodeFences = text.replace(/```(?:json)?/gi, "").replace(/```/g, "");
  const trimmed = withoutCodeFences.trim();

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function analyzeWithGemini({
  resumeText,
  jobDescription,
}: {
  resumeText: string;
  jobDescription?: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing `GEMINI_API_KEY` environment variable. Create a `.env.local` file in the project root with `GEMINI_API_KEY=\"...\"` (and restart `npm run dev`).",
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const modelName = process.env.GEMINI_MODEL ?? "gemini-pro";

  const prompt =
    "You are an expert ATS resume analyzer and tech recruiter.\n\n" +
    "Analyze the following resume and job description.\n\n" +
    "Return ONLY valid JSON in this exact format (no markdown, no extra keys):\n" +
    "{\n" +
    "  \"score\": number,\n" +
    "  \"summary\": \"string\",\n" +
    "  \"skills\": [\"skill1\"],\n" +
    "  \"missing_skills\": [\"skill1\"],\n" +
    "  \"suggestions\": [\"improve bullet points\", \"add metrics\"],\n" +
    "  \"job_match\": number\n" +
    "}\n\n" +
    "Evaluate:\n" +
    "* Resume quality\n" +
    "* ATS compatibility\n" +
    "* Skills match\n" +
    "* Missing keywords\n" +
    "* Actionable improvements\n\n" +
    `Resume:\n${resumeText}\n\n` +
    `Job Description:\n${(jobDescription ?? "").trim() || "N/A"}`;

  const fallback = {
    score: 0,
    summary: "We couldn't parse the AI response. Please try again.",
    skills: [],
    missing_skills: [],
    suggestions: [],
    job_match: 0,
  };

  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const text = result.response.text() ?? "";

    const jsonText = extractJson(text);
    const parsed = JSON.parse(jsonText);

    // Best-effort coercion: Gemini sometimes returns numbers as strings/decimals.
    const normalized = {
      score: Math.round(Number(parsed?.score ?? 0)),
      summary: String(parsed?.summary ?? ""),
      skills: Array.isArray(parsed?.skills)
        ? parsed.skills.map((s: unknown) => String(s))
        : [],
      missing_skills: Array.isArray(parsed?.missing_skills)
        ? parsed.missing_skills.map((s: unknown) => String(s))
        : [],
      suggestions: Array.isArray(parsed?.suggestions)
        ? parsed.suggestions.map((s: unknown) => String(s))
        : [],
      job_match: Math.round(Number(parsed?.job_match ?? 0)),
    };

    return AnalysisOutputSchema.parse(normalized);
  } catch {
    // Fallback path: parsing/validation failed.
    return fallback;
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    let resumeText: string | undefined;
    let jobDescription: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const fileEntry = formData.get("resume");
      const jobEntry = formData.get("jobDescription");

      if (!fileEntry || typeof fileEntry === "string") {
        return NextResponse.json(
          { error: "Missing 'resume' PDF file in form data." },
          { status: 400 },
        );
      }

      jobDescription = typeof jobEntry === "string" ? jobEntry : undefined;

      const arrayBuffer = await fileEntry.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const pdfData = await pdfParse(buffer);
      resumeText = (pdfData.text ?? "").replace(/\s+/g, " ").trim();
    } else {
      const json = await req.json().catch(() => ({}));
      resumeText = typeof json.resumeText === "string" ? json.resumeText : undefined;
      jobDescription =
        typeof json.jobDescription === "string" ? json.jobDescription : undefined;
    }

    if (!resumeText || !resumeText.trim()) {
      return NextResponse.json(
        { error: "Resume text could not be extracted." },
        { status: 400 },
      );
    }

    const result = await analyzeWithGemini({ resumeText, jobDescription });
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Failed to analyze resume. Check server logs and Gemini configuration.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}


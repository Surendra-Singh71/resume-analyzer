export type AnalysisResult = {
  score: number; // 0-100
  summary: string;
  skills: string[];
  missing_skills: string[];
  suggestions: string[];
  job_match: number; // 0-100
};

export type AnalysisHistoryItem = {
  id: string;
  createdAt: string;
  analysis: AnalysisResult;
};


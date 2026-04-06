export interface AnalysisInput {
  conversationType: "professional_dispute" | "corrective_feedback";
  rawText?: string | null;
  transcriptText?: string | null;
}

export interface AnalysisOutput {
  tensionClass: "tense" | "neutral" | "deescalating";
  constructivenessScore: number;
  triggerPhrases: string[];
  deescalatingPhrases: string[];
  recommendations: string[];
}

export interface AnalyzerService {
  analyze(input: AnalysisInput): Promise<AnalysisOutput>;
}

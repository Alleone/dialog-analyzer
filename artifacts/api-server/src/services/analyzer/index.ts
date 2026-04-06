import { MockAnalyzerService } from "./mock-service.js";
import { LocalInferenceService } from "./local-service.js";
import type { AnalyzerService } from "./base.js";

export type { AnalyzerService, AnalysisInput, AnalysisOutput } from "./base.js";

function createAnalyzerService(): AnalyzerService {
  const serviceType = process.env["ANALYZER_SERVICE"] ?? "mock";

  if (serviceType === "local") {
    return new LocalInferenceService();
  }

  return new MockAnalyzerService();
}

export const analyzerService: AnalyzerService = createAnalyzerService();

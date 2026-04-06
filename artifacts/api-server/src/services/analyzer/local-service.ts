import type { AnalyzerService, AnalysisInput, AnalysisOutput } from "./base.js";

/**
 * LocalInferenceService — placeholder for local model inference.
 *
 * This service is designed to be connected to local AI models:
 * - faster-whisper for ASR (audio transcription)
 * - Silero VAD for voice activity detection
 * - Local Hugging Face sentiment/emotion models
 * - sklearn/joblib meta-classifier
 * - Rule-based scoring (loaded from local JSON)
 *
 * Configuration via environment variables:
 *   LOCAL_MODEL_BASE_PATH — base directory for local model files
 *   HF_SENTIMENT_MODEL_PATH — path to Hugging Face sentiment model
 *   HF_EMOTION_MODEL_PATH — path to Hugging Face emotion model
 *   META_CLASSIFIER_PATH — path to sklearn joblib classifier
 *   RULES_JSON_PATH — path to rules JSON file
 *   WHISPER_MODEL_PATH — path to faster-whisper model
 *
 * Audio inference path is separated from text inference path.
 * To enable: set ANALYZER_SERVICE=local in environment.
 */
export class LocalInferenceService implements AnalyzerService {
  async analyze(_input: AnalysisInput): Promise<AnalysisOutput> {
    throw new Error(
      "LocalInferenceService is not yet implemented. " +
        "Connect local Hugging Face models, joblib classifier, and rule-based scoring. " +
        "See src/services/analyzer/local-service.ts for configuration details.",
    );
  }
}

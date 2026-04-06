import type { AnalyzerService, AnalysisInput, AnalysisOutput } from "./base.js";

const TENSE_PATTERNS = [
  /ты (всегда|никогда|постоянно)/i,
  /это (твоя|ваша) вина/i,
  /так нельзя/i,
  /ты неправ/i,
  /ты виноват/i,
  /я требую/i,
  /немедленно/i,
  /безобразие/i,
  /недопустимо/i,
  /категорически против/i,
  /ты не справляешься/i,
  /провал/i,
  /разочарован/i,
];

const CONSTRUCTIVE_PATTERNS = [
  /давай разберём/i,
  /предлагаю/i,
  /какой следующий шаг/i,
  /как мы можем/i,
  /я понимаю/i,
  /согласен/i,
  /хорошая идея/i,
  /давайте обсудим/i,
  /есть ли варианты/i,
  /что если/i,
  /я готов помочь/i,
  /вместе решим/i,
  /постараюсь/i,
];

const DEESCALATING_PATTERNS = [
  /понимаю твою точку зрения/i,
  /давай успокоимся/i,
  /поговорим спокойно/i,
  /я слышу тебя/i,
  /постараемся найти решение/i,
  /я ценю твоё мнение/i,
  /спасибо за честность/i,
  /давай найдём компромисс/i,
];

const TRIGGER_PHRASES_POOL = [
  "ты всегда делаешь это неправильно",
  "это твоя вина",
  "я требую объяснений",
  "так нельзя работать",
  "ты не справляешься",
  "это недопустимо",
  "я разочарован",
  "категорически против",
];

const DEESCALATING_PHRASES_POOL = [
  "давай разберём ситуацию",
  "предлагаю найти решение",
  "я понимаю твою точку зрения",
  "давайте обсудим шаги",
  "готов помочь",
  "постараемся найти компромисс",
];

const RECOMMENDATIONS_BY_TYPE: Record<string, string[]> = {
  professional_dispute: [
    "Используйте факты и конкретные примеры вместо обвинений",
    "Формулируйте позицию от первого лица: «Я считаю...» вместо «Ты делаешь...»",
    "Сделайте паузу перед ответом, чтобы снизить эмоциональное напряжение",
    "Фокусируйтесь на поиске решения, а не на установлении виновных",
    "Задавайте уточняющие вопросы для понимания позиции собеседника",
  ],
  corrective_feedback: [
    "Начните с признания сильных сторон сотрудника",
    "Описывайте конкретное поведение, а не личные качества",
    "Используйте модель SBI: ситуация — поведение — влияние",
    "Завершайте обратную связь конкретными ожиданиями и поддержкой",
    "Дайте сотруднику возможность высказаться и задать вопросы",
  ],
};

function countMatches(text: string, patterns: RegExp[]): number {
  return patterns.filter((p) => p.test(text)).length;
}

function extractMatches(text: string, patterns: RegExp[]): string[] {
  const matches: string[] = [];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      matches.push(match[0]);
    }
  }
  return matches;
}

function pickRandom<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export class MockAnalyzerService implements AnalyzerService {
  async analyze(input: AnalysisInput): Promise<AnalysisOutput> {
    const text = input.rawText ?? input.transcriptText ?? "";

    const tenseCount = countMatches(text, TENSE_PATTERNS);
    const constructiveCount = countMatches(text, CONSTRUCTIVE_PATTERNS);
    const deescalatingCount = countMatches(text, DEESCALATING_PATTERNS);

    let tensionClass: "tense" | "neutral" | "deescalating";
    if (deescalatingCount >= 2 || (deescalatingCount > 0 && tenseCount === 0)) {
      tensionClass = "deescalating";
    } else if (tenseCount >= 2) {
      tensionClass = "tense";
    } else {
      tensionClass = "neutral";
    }

    let base = 40;
    base += constructiveCount * 10;
    base += deescalatingCount * 8;
    base -= tenseCount * 12;

    if (input.conversationType === "corrective_feedback") {
      base += 5;
    }

    const constructivenessScore = Math.max(5, Math.min(95, base));

    const textTriggerPhrases = extractMatches(text, TENSE_PATTERNS);
    const triggerPhrases =
      textTriggerPhrases.length > 0
        ? textTriggerPhrases.slice(0, 3)
        : tenseCount > 0
          ? pickRandom(TRIGGER_PHRASES_POOL, 2)
          : [];

    const textDeescalatingPhrases = extractMatches(text, DEESCALATING_PATTERNS);
    const deescalatingPhrases =
      textDeescalatingPhrases.length > 0
        ? textDeescalatingPhrases.slice(0, 3)
        : constructiveCount > 0
          ? pickRandom(DEESCALATING_PHRASES_POOL, 2)
          : [];

    const allRecs = RECOMMENDATIONS_BY_TYPE[input.conversationType] ?? RECOMMENDATIONS_BY_TYPE.professional_dispute;
    const recommendations = pickRandom(allRecs, Math.min(3, allRecs.length));

    return {
      tensionClass,
      constructivenessScore,
      triggerPhrases,
      deescalatingPhrases,
      recommendations,
    };
  }
}

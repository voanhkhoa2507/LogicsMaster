import { normalizeText, safeJsonParse } from './utils';

export interface QuestionLike {
  id: string;
  code: string;
  type: string;
  domain: string;
  topic: string;
  difficulty: string;
  promptVi: string;
  promptEn: string;
  optionsJson: string;
  correctAnswerJson: string;
  explanationVi: string;
  explanationEn: string;
  distractorNotesJson: string | null;
  sourceCitation: string;
  points: number;
  relatedLessonSlug: string | null;
  relatedLabSlug: string | null;
}

export interface GradedQuestionResult {
  questionId: string;
  code: string;
  type: string;
  domain: string;
  topic: string;
  promptVi: string;
  userAnswer: unknown;
  correctAnswer: unknown;
  earnedPoints: number;
  maxPoints: number;
  isCorrect: boolean;
  isPartial: boolean;
  explanationVi: string;
  explanationEn: string;
  distractorNotes: Record<string, string>;
  sourceCitation: string;
  relatedLessonSlug: string | null;
  relatedLabSlug: string | null;
}

export interface TopicStat {
  topic: string;
  domain: string;
  earned: number;
  max: number;
  pct: number;
  wrongCount: number;
  relatedLessonSlug: string | null;
  relatedLabSlug: string | null;
}

export function gradeExamAttempt(
  questions: QuestionLike[],
  userAnswers: Record<string, unknown>,
  pointsOverrideMap: Record<string, number> = {}
): {
  totalPoints: number;
  earnedPoints: number;
  scorePercent: number;
  questionResults: GradedQuestionResult[];
  topicBreakdown: TopicStat[];
  wrongQuestionIds: string[];
} {
  let totalPoints = 0;
  let earnedPoints = 0;
  const wrongQuestionIds: string[] = [];
  const topicAgg = new Map<string, TopicStat>();

  const questionResults: GradedQuestionResult[] = questions.map((q) => {
    const maxPts = pointsOverrideMap[q.id] ?? q.points ?? 10;
    totalPoints += maxPts;

    const rawUser = userAnswers[q.id];
    const correctSpec = safeJsonParse<unknown>(q.correctAnswerJson, null);
    const distractorNotes = safeJsonParse<Record<string, string>>(q.distractorNotesJson, {});
    let ratio = 0;

    if (rawUser !== undefined && rawUser !== null && rawUser !== '') {
      switch (q.type) {
        case 'MULTIPLE_CHOICE':
        case 'TRUE_FALSE':
        case 'DOCUMENT_ANALYSIS':
        case 'SCENARIO_CASE': {
          ratio = normalizeText(rawUser) === normalizeText(correctSpec) ? 1 : 0;
          break;
        }
        case 'MULTIPLE_SELECT': {
          const expectedArr = Array.isArray(correctSpec) ? correctSpec.map(normalizeText).sort() : [];
          const actualArr = Array.isArray(rawUser) ? rawUser.map(normalizeText).sort() : [];
          if (
            expectedArr.length > 0 &&
            expectedArr.length === actualArr.length &&
            expectedArr.every((v, i) => v === actualArr[i])
          ) {
            ratio = 1;
          } else if (actualArr.length > 0 && expectedArr.length > 0) {
            const hits = actualArr.filter((v) => expectedArr.includes(v)).length;
            const wrongExtras = actualArr.filter((v) => !expectedArr.includes(v)).length;
            ratio = Math.max(0, (hits - wrongExtras * 0.5) / expectedArr.length);
          }
          break;
        }
        case 'MATCHING': {
          const expectedMap = (correctSpec || {}) as Record<string, string>;
          const actualMap = (rawUser || {}) as Record<string, string>;
          const keys = Object.keys(expectedMap);
          if (keys.length > 0) {
            const hits = keys.filter(
              (k) => normalizeText(actualMap[k]) === normalizeText(expectedMap[k])
            ).length;
            ratio = hits / keys.length;
          }
          break;
        }
        case 'PROCESS_SEQUENCING': {
          const expectedSeq = Array.isArray(correctSpec) ? correctSpec.map(String) : [];
          const actualSeq = Array.isArray(rawUser) ? rawUser.map(String) : [];
          if (expectedSeq.length > 0) {
            const hits = expectedSeq.filter((val, idx) => actualSeq[idx] === val).length;
            ratio = hits / expectedSeq.length;
          }
          break;
        }
        case 'FILL_BLANK': {
          const accepted = Array.isArray(correctSpec) ? correctSpec : [String(correctSpec ?? '')];
          const normUser = normalizeText(rawUser);
          ratio = accepted.some((a) => normalizeText(a) === normUser) ? 1 : 0;
          break;
        }
        case 'CALCULATION': {
          const spec = (correctSpec || {}) as { value?: number; tolerance?: number };
          const target = typeof correctSpec === 'number' ? correctSpec : Number(spec.value ?? 0);
          const tol = typeof correctSpec === 'number' ? 0.5 : Number(spec.tolerance ?? 0.5);
          const cleaned = Number(String(rawUser).replace(/,/g, '').replace(/\$/g, '').replace(/%/g, '').trim());
          ratio = !Number.isNaN(cleaned) && Math.abs(cleaned - target) <= tol ? 1 : 0;
          break;
        }
        case 'SHORT_ANSWER': {
          const spec = (correctSpec || {}) as { keywords?: string[]; minHits?: number };
          const keywords = Array.isArray(spec.keywords) ? spec.keywords : Array.isArray(correctSpec) ? correctSpec.map(String) : [];
          const minHits = spec.minHits ?? Math.max(1, Math.ceil(keywords.length * 0.6));
          const normUser = normalizeText(rawUser);
          if (keywords.length > 0) {
            const hits = keywords.filter((kw) => normUser.includes(normalizeText(kw))).length;
            ratio = Math.min(1, hits / Math.max(1, minHits));
          } else if (normUser.length >= 25) {
            ratio = 0.7;
          }
          break;
        }
        default: {
          ratio = normalizeText(rawUser) === normalizeText(correctSpec) ? 1 : 0;
        }
      }
    }

    const earned = Math.round(maxPts * ratio);
    earnedPoints += earned;
    const isCorrect = ratio >= 0.999;
    const isPartial = ratio > 0 && ratio < 0.999;

    if (!isCorrect) {
      wrongQuestionIds.push(q.id);
    }

    const existing = topicAgg.get(q.topic) || {
      topic: q.topic,
      domain: q.domain,
      earned: 0,
      max: 0,
      pct: 0,
      wrongCount: 0,
      relatedLessonSlug: q.relatedLessonSlug,
      relatedLabSlug: q.relatedLabSlug,
    };
    existing.earned += earned;
    existing.max += maxPts;
    if (!isCorrect) existing.wrongCount += 1;
    if (!existing.relatedLessonSlug && q.relatedLessonSlug) existing.relatedLessonSlug = q.relatedLessonSlug;
    if (!existing.relatedLabSlug && q.relatedLabSlug) existing.relatedLabSlug = q.relatedLabSlug;
    topicAgg.set(q.topic, existing);

    return {
      questionId: q.id,
      code: q.code,
      type: q.type,
      domain: q.domain,
      topic: q.topic,
      promptVi: q.promptVi,
      userAnswer: rawUser ?? null,
      correctAnswer: correctSpec,
      earnedPoints: earned,
      maxPoints: maxPts,
      isCorrect,
      isPartial,
      explanationVi: q.explanationVi,
      explanationEn: q.explanationEn,
      distractorNotes,
      sourceCitation: q.sourceCitation,
      relatedLessonSlug: q.relatedLessonSlug,
      relatedLabSlug: q.relatedLabSlug,
    };
  });

  const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const topicBreakdown = Array.from(topicAgg.values())
    .map((t) => ({
      ...t,
      pct: t.max > 0 ? Math.round((t.earned / t.max) * 100) : 0,
    }))
    .sort((a, b) => a.pct - b.pct);

  return {
    totalPoints,
    earnedPoints,
    scorePercent,
    questionResults,
    topicBreakdown,
    wrongQuestionIds,
  };
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { awardXpAndBadges, requireUser } from '@/lib/auth';
import { gradeExamAttempt } from '@/lib/exam-grader';
import { safeJsonParse } from '@/lib/utils';

const schema = z.object({
  answers: z.record(z.unknown()).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { attemptId } = await context.params;
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: { exam: true },
  });
  if (!attempt || attempt.userId !== auth.user.id) {
    return NextResponse.json({ error: 'Không tìm thấy bài thi.' }, { status: 404 });
  }
  if (attempt.status === 'SUBMITTED') {
    return NextResponse.json({
      ok: true,
      alreadySubmitted: true,
      scorePercent: attempt.scorePercent,
      passed: attempt.passed,
    });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  const storedAnswers = safeJsonParse<Record<string, unknown>>(attempt.answersJson, {});
  const finalAnswers = parsed.success && parsed.data.answers ? parsed.data.answers : storedAnswers;

  const questionIds = safeJsonParse<string[]>(attempt.questionIdsJson, []);
  const rawQuestions = await prisma.question.findMany({ where: { id: { in: questionIds } } });
  const map = new Map(rawQuestions.map((q) => [q.id, q]));
  const orderedQuestions = questionIds
    .map((id) => map.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const pointsOverrideMap: Record<string, number> = {};
  if (attempt.examId) {
    const links = await prisma.examQuestion.findMany({ where: { examId: attempt.examId } });
    for (const l of links) {
      if (l.pointsOverride) pointsOverrideMap[l.questionId] = l.pointsOverride;
    }
  }

  const graded = gradeExamAttempt(orderedQuestions, finalAnswers, pointsOverrideMap);
  const passingPct = attempt.exam?.passingPercent ?? 70;
  const passed = graded.scorePercent >= passingPct;
  const submittedAt = new Date();
  const timeSpentSeconds = Math.max(
    1,
    Math.min(
      attempt.timeLimitMinutes * 60,
      Math.round((submittedAt.getTime() - attempt.startedAt.getTime()) / 1000)
    )
  );

  await prisma.examAttempt.update({
    where: { id: attempt.id },
    data: {
      status: 'SUBMITTED',
      answersJson: JSON.stringify(finalAnswers),
      totalPoints: graded.totalPoints,
      earnedPoints: graded.earnedPoints,
      scorePercent: graded.scorePercent,
      passed,
      submittedAt,
      timeSpentSeconds,
      topicBreakdownJson: JSON.stringify(graded.topicBreakdown),
      questionResultsJson: JSON.stringify(graded.questionResults),
      wrongQuestionIdsJson: JSON.stringify(graded.wrongQuestionIds),
    },
  });

  const xpAwarded = passed ? (attempt.exam?.xpReward ?? 80) : 25;
  await awardXpAndBadges(auth.user.id, xpAwarded, Math.max(5, Math.round(timeSpentSeconds / 60)));

  return NextResponse.json({
    ok: true,
    attemptId: attempt.id,
    scorePercent: graded.scorePercent,
    earnedPoints: graded.earnedPoints,
    totalPoints: graded.totalPoints,
    passed,
    xpAwarded,
    topicBreakdown: graded.topicBreakdown,
    wrongCount: graded.wrongQuestionIds.length,
  });
}

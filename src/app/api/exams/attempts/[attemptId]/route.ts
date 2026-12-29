import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { attemptId } = await context.params;
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: { exam: true },
  });
  if (!attempt) return NextResponse.json({ error: 'Không tìm thấy bài thi.' }, { status: 404 });
  if (attempt.userId !== auth.user.id && auth.user.role === 'LEARNER') {
    return NextResponse.json({ error: 'Không có quyền xem bài thi này.' }, { status: 403 });
  }

  const questionIds = safeJsonParse<string[]>(attempt.questionIdsJson, []);
  const rawQuestions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
  });
  const map = new Map(rawQuestions.map((q) => [q.id, q]));

  // IMPORTANT: Never expose correctAnswerJson or explanation while IN_PROGRESS!
  const questions = questionIds
    .map((id) => map.get(id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .map((q) => ({
      id: q.id,
      code: q.code,
      type: q.type,
      domain: q.domain,
      topic: q.topic,
      difficulty: q.difficulty,
      promptVi: q.promptVi,
      promptEn: q.promptEn,
      exhibit: safeJsonParse(q.exhibitJson, null),
      options: safeJsonParse(q.optionsJson, []),
      points: q.points,
      ...(attempt.status === 'SUBMITTED'
        ? {
            correctAnswer: safeJsonParse(q.correctAnswerJson, null),
            explanationVi: q.explanationVi,
            explanationEn: q.explanationEn,
            sourceCitation: q.sourceCitation,
          }
        : {}),
    }));

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      titleVi: attempt.exam?.titleVi || attempt.customTitle || 'Bài luyện tập',
      mode: attempt.mode,
      status: attempt.status,
      timeLimitMinutes: attempt.timeLimitMinutes,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      submittedAt: attempt.submittedAt,
      answers: safeJsonParse<Record<string, unknown>>(attempt.answersJson, {}),
      flaggedIds: safeJsonParse<string[]>(attempt.flaggedIdsJson, []),
      totalPoints: attempt.totalPoints,
      earnedPoints: attempt.earnedPoints,
      scorePercent: attempt.scorePercent,
      passed: attempt.passed,
      topicBreakdown: safeJsonParse(attempt.topicBreakdownJson, []),
      questionResults: safeJsonParse(attempt.questionResultsJson, []),
    },
    questions,
  });
}

const patchSchema = z.object({
  answers: z.record(z.unknown()).optional(),
  flaggedIds: z.array(z.string()).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { attemptId } = await context.params;
  const attempt = await prisma.examAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.userId !== auth.user.id) {
    return NextResponse.json({ error: 'Không tìm thấy phiên thi.' }, { status: 404 });
  }
  if (attempt.status !== 'IN_PROGRESS') {
    return NextResponse.json({ error: 'Bài thi đã nộp, không thể chỉnh sửa.' }, { status: 400 });
  }

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dữ liệu lưu tạm không hợp lệ.' }, { status: 400 });
  }

  const data: Record<string, string> = {};
  if (parsed.data.answers) data.answersJson = JSON.stringify(parsed.data.answers);
  if (parsed.data.flaggedIds) data.flaggedIdsJson = JSON.stringify(parsed.data.flaggedIds);

  await prisma.examAttempt.update({ where: { id: attemptId }, data });
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}

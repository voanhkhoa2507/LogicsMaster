import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';

const schema = z.object({
  mode: z.enum(['PRACTICE', 'SIMULATION']).default('SIMULATION'),
  resumeIfExists: z.boolean().default(true),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const exam = await prisma.exam.findUnique({
    where: { slug },
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
        include: { question: true },
      },
    },
  });
  if (!exam || !exam.isPublished) {
    return NextResponse.json({ error: 'Không tìm thấy đề thi.' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  const mode = parsed.success ? parsed.data.mode : 'SIMULATION';
  const resume = parsed.success ? parsed.data.resumeIfExists : true;

  if (resume) {
    const activeAttempt = await prisma.examAttempt.findFirst({
      where: {
        userId: auth.user.id,
        examId: exam.id,
        status: 'IN_PROGRESS',
        expiresAt: { gt: new Date() },
      },
      orderBy: { startedAt: 'desc' },
    });
    if (activeAttempt) {
      return NextResponse.json({ ok: true, attemptId: activeAttempt.id, resumed: true });
    }
  }

  const usedCount = await prisma.examAttempt.count({
    where: { userId: auth.user.id, examId: exam.id },
  });
  if (usedCount >= exam.maxAttempts) {
    return NextResponse.json(
      { error: `Bạn đã dùng hết số lần thi cho phép (${exam.maxAttempts} lần).` },
      { status: 400 }
    );
  }

  let qIds = exam.questions.map((eq: { questionId: string }) => eq.questionId);
  if (exam.shuffleQuestions) {
    qIds = [...qIds].sort(() => Math.random() - 0.5);
  }
  const totalPoints = exam.questions.reduce(
    (s: number, eq: { pointsOverride?: number | null; question: { points: number } }) =>
      s + (eq.pointsOverride ?? eq.question.points),
    0
  );

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + exam.timeLimitMinutes * 60 * 1000);

  const attempt = await prisma.examAttempt.create({
    data: {
      userId: auth.user.id,
      examId: exam.id,
      mode,
      status: 'IN_PROGRESS',
      questionIdsJson: JSON.stringify(qIds),
      answersJson: JSON.stringify({}),
      flaggedIdsJson: JSON.stringify([]),
      totalPoints,
      timeLimitMinutes: exam.timeLimitMinutes,
      startedAt,
      expiresAt,
    },
  });

  // Also ensure safe parsing import stays used cleanly
  void safeJsonParse;

  return NextResponse.json({ ok: true, attemptId: attempt.id, resumed: false });
}

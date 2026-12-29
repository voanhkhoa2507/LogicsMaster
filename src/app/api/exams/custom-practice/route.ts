import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';

const schema = z.object({
  domain: z.string().optional(),
  difficulty: z.string().optional(),
  reviewFilter: z.enum(['ALL', 'WRONG_ONLY']).default('ALL'),
  questionCount: z.number().int().min(3).max(40).default(10),
  mode: z.enum(['PRACTICE', 'SIMULATION']).default('PRACTICE'),
});

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Cấu hình phiên luyện không hợp lệ.' }, { status: 400 });
  }

  const { domain, difficulty, reviewFilter, questionCount, mode } = parsed.data;
  const where: Record<string, unknown> = {};
  if (domain && domain !== 'ALL') where.domain = domain;
  if (difficulty && difficulty !== 'ALL') where.difficulty = difficulty;

  if (reviewFilter === 'WRONG_ONLY') {
    const pastAttempts = await prisma.examAttempt.findMany({
      where: { userId: auth.user.id, status: 'SUBMITTED' },
      select: { wrongQuestionIdsJson: true },
    });
    const wrongSet = new Set<string>();
    for (const a of pastAttempts) {
      for (const qid of safeJsonParse<string[]>(a.wrongQuestionIdsJson, [])) {
        wrongSet.add(qid);
      }
    }
    if (wrongSet.size === 0) {
      return NextResponse.json(
        { error: 'Bạn chưa có câu trả lời sai nào để ôn lại! Hãy làm 1 bài thi trước.' },
        { status: 400 }
      );
    }
    where.id = { in: Array.from(wrongSet) };
  }

  const candidates = await prisma.question.findMany({ where });
  if (candidates.length === 0) {
    return NextResponse.json({ error: 'Không có câu hỏi nào khớp bộ lọc đã chọn.' }, { status: 400 });
  }

  const selected = [...candidates]
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(questionCount, candidates.length));

  const timeLimitMinutes = Math.max(5, Math.ceil(selected.length * 1.5));
  const totalPoints = selected.reduce((s, q) => s + q.points, 0);
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + timeLimitMinutes * 60 * 1000);

  const label =
    reviewFilter === 'WRONG_ONLY'
      ? `Ôn tập câu đã sai (${selected.length} câu)`
      : `Phiên luyện tùy chỉnh · ${domain && domain !== 'ALL' ? domain : 'Tổng hợp'} (${selected.length} câu)`;

  const attempt = await prisma.examAttempt.create({
    data: {
      userId: auth.user.id,
      examId: null,
      customTitle: label,
      mode,
      status: 'IN_PROGRESS',
      questionIdsJson: JSON.stringify(selected.map((q) => q.id)),
      answersJson: JSON.stringify({}),
      flaggedIdsJson: JSON.stringify([]),
      totalPoints,
      timeLimitMinutes,
      startedAt,
      expiresAt,
    },
  });

  return NextResponse.json({ ok: true, attemptId: attempt.id });
}

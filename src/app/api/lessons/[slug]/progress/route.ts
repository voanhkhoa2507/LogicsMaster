import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { awardXpAndBadges, requireUser } from '@/lib/auth';

const schema = z.object({
  status: z.enum(['IN_PROGRESS', 'COMPLETED']).default('COMPLETED'),
  quizScore: z.number().min(0).max(100).optional(),
  timeSpentMin: z.number().int().min(1).max(300).optional(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const lesson = await prisma.lesson.findUnique({ where: { slug } });
  if (!lesson) {
    return NextResponse.json({ error: 'Không tìm thấy bài học.' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dữ liệu tiến độ không hợp lệ.' }, { status: 400 });
  }

  const prev = await prisma.lessonProgress.findUnique({
    where: { userId_lessonId: { userId: auth.user.id, lessonId: lesson.id } },
  });

  const isFirstCompletion = parsed.data.status === 'COMPLETED' && prev?.status !== 'COMPLETED';

  const progress = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: auth.user.id, lessonId: lesson.id } },
    create: {
      userId: auth.user.id,
      lessonId: lesson.id,
      status: parsed.data.status,
      quizScore: parsed.data.quizScore,
      timeSpentMin: parsed.data.timeSpentMin ?? lesson.estimatedMinutes,
      completedAt: parsed.data.status === 'COMPLETED' ? new Date() : null,
    },
    update: {
      status: parsed.data.status === 'COMPLETED' ? 'COMPLETED' : prev?.status || 'IN_PROGRESS',
      quizScore: parsed.data.quizScore ?? prev?.quizScore,
      timeSpentMin: parsed.data.timeSpentMin ?? prev?.timeSpentMin ?? lesson.estimatedMinutes,
      completedAt: parsed.data.status === 'COMPLETED' ? prev?.completedAt || new Date() : prev?.completedAt,
    },
  });

  let updatedXp = auth.user.xp;
  if (isFirstCompletion) {
    const u = await awardXpAndBadges(auth.user.id, lesson.xpReward, lesson.estimatedMinutes);
    updatedXp = u.xp;
  }

  return NextResponse.json({ ok: true, progress, xpAwarded: isFirstCompletion ? lesson.xpReward : 0, totalXp: updatedXp });
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { awardXpAndBadges, requireUser } from '@/lib/auth';

const createSchema = z.object({
  action: z.enum(['ADD', 'REVIEW']),
  termEn: z.string().min(1),
  termVi: z.string().optional(),
  definitionVi: z.string().optional(),
  domain: z.string().optional(),
  lessonSlug: z.string().optional(),
  rating: z.enum(['AGAIN', 'HARD', 'GOOD', 'EASY']).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Dữ liệu thẻ ghi nhớ không hợp lệ.' }, { status: 400 });

  const d = parsed.data;
  if (d.action === 'ADD') {
    const card = await prisma.flashcardReview.upsert({
      where: { userId_termEn: { userId: auth.user.id, termEn: d.termEn } },
      create: {
        userId: auth.user.id,
        termEn: d.termEn,
        termVi: d.termVi || d.termEn,
        definitionVi: d.definitionVi || '',
        domain: d.domain || 'General',
        lessonSlug: d.lessonSlug || null,
        nextReviewAt: new Date(),
      },
      update: {
        termVi: d.termVi || d.termEn,
        definitionVi: d.definitionVi || '',
      },
    });
    return NextResponse.json({ ok: true, card });
  }

  // SM-2 Spaced Repetition interval update
  const card = await prisma.flashcardReview.findUnique({
    where: { userId_termEn: { userId: auth.user.id, termEn: d.termEn } },
  });
  if (!card) return NextResponse.json({ error: 'Không tìm thấy thẻ ghi nhớ.' }, { status: 404 });

  const rating = d.rating || 'GOOD';
  let { easeFactor, intervalDays, repetitions } = card;
  if (rating === 'AGAIN') {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (rating === 'HARD') {
    repetitions += 1;
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, easeFactor - 0.1);
  } else if (rating === 'GOOD') {
    repetitions += 1;
    intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * easeFactor);
  } else {
    repetitions += 1;
    intervalDays = repetitions === 1 ? 4 : Math.round(intervalDays * easeFactor * 1.3);
    easeFactor += 0.15;
  }

  const nextReviewAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  const updated = await prisma.flashcardReview.update({
    where: { id: card.id },
    data: { easeFactor, intervalDays, repetitions, lastResult: rating, nextReviewAt },
  });

  await awardXpAndBadges(auth.user.id, 5, 1);
  return NextResponse.json({ ok: true, card: updated });
}

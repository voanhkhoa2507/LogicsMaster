import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const lesson = await prisma.lesson.findUnique({ where: { slug } });
  if (!lesson) return NextResponse.json({ error: 'Không tìm thấy bài học.' }, { status: 404 });

  const existing = await prisma.lessonBookmark.findUnique({
    where: { userId_lessonId: { userId: auth.user.id, lessonId: lesson.id } },
  });

  if (existing) {
    await prisma.lessonBookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true, bookmarked: false });
  }

  await prisma.lessonBookmark.create({
    data: { userId: auth.user.id, lessonId: lesson.id },
  });
  return NextResponse.json({ ok: true, bookmarked: true });
}

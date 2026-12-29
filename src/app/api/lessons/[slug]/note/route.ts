import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

const schema = z.object({ content: z.string().max(10000) });

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const lesson = await prisma.lesson.findUnique({ where: { slug } });
  if (!lesson) return NextResponse.json({ error: 'Không tìm thấy bài học.' }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Ghi chú không hợp lệ.' }, { status: 400 });

  const note = await prisma.lessonNote.upsert({
    where: { userId_lessonId: { userId: auth.user.id, lessonId: lesson.id } },
    create: { userId: auth.user.id, lessonId: lesson.id, content: parsed.data.content },
    update: { content: parsed.data.content },
  });

  return NextResponse.json({ ok: true, note });
}

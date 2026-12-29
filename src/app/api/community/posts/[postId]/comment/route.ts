import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

const schema = z.object({
  content: z.string().min(2, 'Bình luận quá ngắn').max(3000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ postId: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { postId } = await context.params;
  const post = await prisma.communityPost.findUnique({ where: { id: postId } });
  if (!post) return NextResponse.json({ error: 'Không tìm thấy bài viết.' }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const comment = await prisma.communityComment.create({
    data: {
      postId,
      userId: auth.user.id,
      content: parsed.data.content.trim(),
      isInstructorPinned: auth.user.role === 'INSTRUCTOR' || auth.user.role === 'ADMIN',
    },
    include: { user: { select: { id: true, name: true, role: true } } },
  });

  return NextResponse.json({ ok: true, comment }, { status: 201 });
}

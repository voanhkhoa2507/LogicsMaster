import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ postId: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { postId } = await context.params;
  const post = await prisma.communityPost.update({
    where: { id: postId },
    data: { upvotes: { increment: 1 } },
    select: { id: true, upvotes: true },
  });
  return NextResponse.json({ ok: true, post });
}

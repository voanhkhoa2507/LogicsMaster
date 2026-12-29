import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const tag = req.nextUrl.searchParams.get('tag');
  const where = tag && tag !== 'ALL' ? { tag } : {};
  const posts = await prisma.communityPost.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, role: true } },
      comments: {
        orderBy: { createdAt: 'asc' },
        include: { user: { select: { id: true, name: true, role: true } } },
      },
    },
  });
  return NextResponse.json({ posts });
}

const createSchema = z.object({
  title: z.string().min(5, 'Tiêu đề tối thiểu 5 ký tự').max(200),
  content: z.string().min(10, 'Nội dung tối thiểu 10 ký tự').max(5000),
  tag: z.string().min(1).default('Freight Forwarding'),
});

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Nội dung không hợp lệ.' }, { status: 400 });
  }

  const post = await prisma.communityPost.create({
    data: {
      userId: auth.user.id,
      title: parsed.data.title.trim(),
      content: parsed.data.content.trim(),
      tag: parsed.data.tag,
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
      comments: {
        include: { user: { select: { id: true, name: true, role: true } } },
      },
    },
  });

  return NextResponse.json({ ok: true, post }, { status: 201 });
}

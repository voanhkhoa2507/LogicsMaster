import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireAdmin, requireInstructorOrAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      xp: true,
      streakDays: true,
      selectedRoadmapSlug: true,
      createdAt: true,
      _count: {
        select: { lessonProgress: true, labSubmissions: true, caseAttempts: true, examAttempts: true },
      },
    },
  });
  return NextResponse.json({ users });
}

const patchSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['LEARNER', 'INSTRUCTOR', 'ADMIN']).optional(),
  active: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Dữ liệu không hợp lệ.' }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (parsed.data.role) data.role = parsed.data.role;
  if (parsed.data.active !== undefined) data.active = parsed.data.active;

  const updated = await prisma.user.update({
    where: { id: parsed.data.userId },
    data,
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  return NextResponse.json({ ok: true, user: updated });
}

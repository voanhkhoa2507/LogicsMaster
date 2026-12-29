import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';

const schema = z.object({
  roadmapSlug: z.string().min(1),
  careerGoal: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Vui lòng chọn lộ trình hợp lệ.' }, { status: 400 });
  }

  const roadmap = await prisma.roadmap.findUnique({ where: { slug: parsed.data.roadmapSlug } });
  if (!roadmap) {
    return NextResponse.json({ error: 'Không tìm thấy lộ trình này.' }, { status: 404 });
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      selectedRoadmapSlug: roadmap.slug,
      careerGoal: parsed.data.careerGoal || roadmap.titleVi,
    },
    select: { id: true, selectedRoadmapSlug: true, careerGoal: true },
  });

  return NextResponse.json({ ok: true, user: updated, roadmap: { slug: roadmap.slug, titleVi: roadmap.titleVi } });
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireInstructorOrAdmin } from '@/lib/auth';

const schema = z.object({
  caseAttemptId: z.string().min(1),
  instructorScore: z.number().int().min(0).max(100),
  instructorFeedback: z.string().min(3).max(2000),
});

export async function POST(req: NextRequest) {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Dữ liệu chấm điểm không hợp lệ.' }, { status: 400 });

  const updated = await prisma.caseAttempt.update({
    where: { id: parsed.data.caseAttemptId },
    data: {
      instructorScore: parsed.data.instructorScore,
      instructorFeedback: parsed.data.instructorFeedback.trim(),
      gradedByUserId: auth.user.id,
    },
  });
  return NextResponse.json({ ok: true, attempt: updated });
}

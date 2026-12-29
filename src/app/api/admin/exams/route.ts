import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireInstructorOrAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const exams = await prisma.exam.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { questions: true, attempts: true } } },
  });
  return NextResponse.json({ exams });
}

const patchExamSchema = z.object({
  examId: z.string().min(1),
  timeLimitMinutes: z.number().int().min(5).max(300).optional(),
  passingPercent: z.number().int().min(30).max(100).optional(),
  maxAttempts: z.number().int().min(1).max(100).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = patchExamSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Cấu hình đề thi không hợp lệ.' }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (parsed.data.timeLimitMinutes !== undefined) data.timeLimitMinutes = parsed.data.timeLimitMinutes;
  if (parsed.data.passingPercent !== undefined) data.passingPercent = parsed.data.passingPercent;
  if (parsed.data.maxAttempts !== undefined) data.maxAttempts = parsed.data.maxAttempts;
  if (parsed.data.isPublished !== undefined) data.isPublished = parsed.data.isPublished;

  const updated = await prisma.exam.update({
    where: { id: parsed.data.examId },
    data,
  });
  return NextResponse.json({ ok: true, exam: updated });
}

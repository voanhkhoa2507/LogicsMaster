import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireInstructorOrAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const questions = await prisma.question.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return NextResponse.json({ questions });
}

const createQSchema = z.object({
  code: z.string().min(3).optional(),
  type: z.enum([
    'MULTIPLE_CHOICE',
    'MULTIPLE_SELECT',
    'TRUE_FALSE',
    'FILL_BLANK',
    'CALCULATION',
    'SHORT_ANSWER',
  ]),
  domain: z.string().min(2),
  topic: z.string().min(2),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('INTERMEDIATE'),
  promptVi: z.string().min(8),
  promptEn: z.string().optional(),
  options: z.array(z.object({ id: z.string(), text: z.string() })).optional(),
  correctAnswer: z.unknown(),
  explanationVi: z.string().min(5),
  sourceCitation: z.string().optional(),
  points: z.number().int().min(1).max(100).default(10),
});

export async function POST(req: NextRequest) {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createQSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const code = parsed.data.code || `Q-CMS-${Date.now().toString(36).toUpperCase()}`;
  const q = await prisma.question.create({
    data: {
      code,
      type: parsed.data.type,
      domain: parsed.data.domain,
      topic: parsed.data.topic,
      difficulty: parsed.data.difficulty,
      promptVi: parsed.data.promptVi,
      promptEn: parsed.data.promptEn || parsed.data.promptVi,
      optionsJson: JSON.stringify(parsed.data.options ?? []),
      correctAnswerJson: JSON.stringify(parsed.data.correctAnswer),
      explanationVi: parsed.data.explanationVi,
      explanationEn: parsed.data.explanationVi,
      sourceCitation: parsed.data.sourceCitation || 'LogiMaster CMS',
      points: parsed.data.points,
    },
  });
  return NextResponse.json({ ok: true, question: q }, { status: 201 });
}

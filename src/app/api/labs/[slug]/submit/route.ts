import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { awardXpAndBadges, requireUser } from '@/lib/auth';
import { gradeLabSubmission, type LabFieldRule } from '@/lib/lab-grader';
import { safeJsonParse } from '@/lib/utils';

const schema = z.object({
  answers: z.record(z.unknown()),
  hintsUsed: z.number().int().min(0).default(0),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const lab = await prisma.lab.findUnique({ where: { slug } });
  if (!lab) return NextResponse.json({ error: 'Không tìm thấy bài Lab.' }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Dữ liệu bài làm Lab không hợp lệ.' }, { status: 400 });
  }

  const rules = safeJsonParse<LabFieldRule[]>(lab.workspaceConfigJson, []);
  const result = gradeLabSubmission(rules, parsed.data.answers, lab.passScore);

  const prevSubs = await prisma.labSubmission.findMany({
    where: { userId: auth.user.id, labId: lab.id },
    orderBy: { submittedAt: 'desc' },
  });
  const previouslyPassed = prevSubs.some((s) => s.passed);
  const attemptNumber = prevSubs.length + 1;

  const submission = await prisma.labSubmission.create({
    data: {
      userId: auth.user.id,
      labId: lab.id,
      answersJson: JSON.stringify(parsed.data.answers),
      score: result.score,
      maxScore: result.maxScore,
      passed: result.passed,
      hintsUsed: parsed.data.hintsUsed,
      attemptNumber,
      feedbackJson: JSON.stringify(result),
    },
  });

  let xpAwarded = 0;
  if (result.passed && !previouslyPassed) {
    xpAwarded = lab.xpReward;
    await awardXpAndBadges(auth.user.id, xpAwarded, lab.estimatedMinutes);
  } else if (attemptNumber === 1) {
    xpAwarded = 15;
    await awardXpAndBadges(auth.user.id, xpAwarded, 10);
  }

  return NextResponse.json({
    ok: true,
    submissionId: submission.id,
    attemptNumber,
    xpAwarded,
    result,
    modelSolution: safeJsonParse(lab.modelSolutionJson, {}),
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { awardXpAndBadges, requireUser } from '@/lib/auth';
import {
  gradeCaseAttempt,
  type CaseDecisionNode,
  type CaseRubricKeyword,
  type CaseRubricWeight,
} from '@/lib/case-grader';
import { safeJsonParse } from '@/lib/utils';

const schema = z.object({
  selectedChoices: z.record(z.string()),
  writtenAnalysis: z.string().default(''),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const { slug } = await context.params;
  const cs = await prisma.caseStudy.findUnique({ where: { slug } });
  if (!cs) return NextResponse.json({ error: 'Không tìm thấy Case Study.' }, { status: 404 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Dữ liệu bài làm Case không hợp lệ.' }, { status: 400 });

  const nodes = safeJsonParse<CaseDecisionNode[]>(cs.decisionNodesJson, []);
  const weights = safeJsonParse<CaseRubricWeight[]>(cs.rubricWeightsJson, []);
  const keywords = safeJsonParse<CaseRubricKeyword[]>(cs.rubricKeywordsJson, []);

  const grade = gradeCaseAttempt(
    nodes,
    weights,
    keywords,
    parsed.data.selectedChoices,
    parsed.data.writtenAnalysis
  );

  const prevCount = await prisma.caseAttempt.count({
    where: { userId: auth.user.id, caseStudyId: cs.id },
  });

  const attempt = await prisma.caseAttempt.create({
    data: {
      userId: auth.user.id,
      caseStudyId: cs.id,
      selectedChoicesJson: JSON.stringify(parsed.data.selectedChoices),
      writtenAnalysis: parsed.data.writtenAnalysis,
      autoScore: grade.autoScore,
      rubricBreakdownJson: JSON.stringify(grade),
    },
  });

  const xpAwarded = prevCount === 0 ? cs.xpReward : 10;
  await awardXpAndBadges(auth.user.id, xpAwarded, cs.estimatedMinutes);

  return NextResponse.json({
    ok: true,
    attemptId: attempt.id,
    xpAwarded,
    result: grade,
    optimalSolutionVi: cs.optimalSolutionVi,
    takeaways: safeJsonParse<string[]>(cs.takeawaysJson, []),
  });
}

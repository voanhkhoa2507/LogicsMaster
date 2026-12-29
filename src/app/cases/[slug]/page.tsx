import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { CaseStudyClient } from '@/components/cases/CaseStudyClient';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, cs] = await Promise.all([
    getCurrentUser(),
    prisma.caseStudy.findUnique({ where: { slug } }),
  ]);
  if (!cs) notFound();

  return (
    <AppShell user={user} pageTitle={`${cs.code} · ${cs.titleVi}`}>
      <CaseStudyClient
        loggedIn={Boolean(user)}
        caseStudy={{
          id: cs.id,
          slug: cs.slug,
          code: cs.code,
          domain: cs.domain,
          level: cs.level,
          titleVi: cs.titleVi,
          titleEn: cs.titleEn,
          contextVi: cs.contextVi,
          learnerRoleVi: cs.learnerRoleVi,
          objectives: safeJsonParse(cs.objectivesJson, []),
          inputData: safeJsonParse(cs.inputDataJson, {}),
          problemTriggerVi: cs.problemTriggerVi,
          decisionNodes: safeJsonParse(cs.decisionNodesJson, []),
          rubricWeights: safeJsonParse(cs.rubricWeightsJson, []),
          relatedLessonSlug: cs.relatedLessonSlug,
          relatedLabSlug: cs.relatedLabSlug,
          xpReward: cs.xpReward,
        }}
      />
    </AppShell>
  );
}

import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { LabWorkspaceClient } from '@/components/labs/LabWorkspaceClient';
import { safeJsonParse } from '@/lib/utils';
import type { LabFieldRule } from '@/lib/lab-grader';

export const dynamic = 'force-dynamic';

export default async function LabDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, lab] = await Promise.all([
    getCurrentUser(),
    prisma.lab.findUnique({ where: { slug } }),
  ]);
  if (!lab) notFound();

  let initialAttempts = 0;
  let initialBestScore: number | null = null;
  if (user) {
    const subs = await prisma.labSubmission.findMany({
      where: { userId: user.id, labId: lab.id },
      orderBy: { score: 'desc' },
    });
    initialAttempts = subs.length;
    initialBestScore = subs[0]?.score ?? null;
  }

  return (
    <AppShell user={user} fullBleed pageTitle={`${lab.code} · ${lab.titleVi}`}>
      <LabWorkspaceClient
        loggedIn={Boolean(user)}
        initialAttempts={initialAttempts}
        initialBestScore={initialBestScore}
        lab={{
          id: lab.id,
          slug: lab.slug,
          code: lab.code,
          labType: lab.labType,
          domain: lab.domain,
          difficulty: lab.difficulty,
          titleVi: lab.titleVi,
          titleEn: lab.titleEn,
          summaryVi: lab.summaryVi,
          objectives: safeJsonParse<string[]>(lab.objectivesJson, []),
          prerequisitesVi: lab.prerequisitesVi,
          inputData: safeJsonParse<Record<string, unknown>>(lab.inputDataJson, {}),
          fields: safeJsonParse<LabFieldRule[]>(lab.workspaceConfigJson, []),
          hints: safeJsonParse<string[]>(lab.hintsJson, []),
          simulationNoticeVi: lab.simulationNoticeVi,
          passScore: lab.passScore,
          xpReward: lab.xpReward,
          relatedLessonSlug: lab.relatedLessonSlug,
        }}
      />
    </AppShell>
  );
}

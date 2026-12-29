import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { RoadmapExplorer } from '@/components/roadmaps/RoadmapExplorer';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function RoadmapsPage() {
  const [user, rawRoadmaps] = await Promise.all([
    getCurrentUser(),
    prisma.roadmap.findMany({
      orderBy: { orderIndex: 'asc' },
      include: { _count: { select: { stages: true } } },
    }),
  ]);

  const roadmaps = rawRoadmaps.map((r) => ({
    id: r.id,
    slug: r.slug,
    titleVi: r.titleVi,
    titleEn: r.titleEn,
    category: r.category,
    descriptionVi: r.descriptionVi,
    targetRoles: safeJsonParse<string[]>(r.targetRolesJson, []),
    estimatedWeeks: r.estimatedWeeks,
    stageCount: r._count.stages,
  }));

  return (
    <AppShell user={user} pageTitle="Lộ trình Nghề nghiệp Logistics (19 Roadmaps)">
      <RoadmapExplorer
        roadmaps={roadmaps}
        selectedSlug={user?.selectedRoadmapSlug || null}
        loggedIn={Boolean(user)}
      />
    </AppShell>
  );
}

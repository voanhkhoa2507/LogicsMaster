'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { RoadmapExplorer } from '@/components/roadmaps/RoadmapExplorer';
import { useAuth } from '@/context/AuthContext';
import { STATIC_ROADMAPS } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

export default function RoadmapsPage() {
  const { user, navUser } = useAuth();

  const roadmaps = STATIC_ROADMAPS.map((r) => ({
    id: r.id,
    slug: r.slug,
    titleVi: r.titleVi,
    titleEn: r.titleEn,
    category: r.category,
    descriptionVi: r.descriptionVi,
    targetRoles: safeJsonParse<string[]>(r.targetRolesJson, []),
    estimatedWeeks: r.estimatedWeeks,
    stageCount: r.stages.length,
  }));

  return (
    <AppShell user={navUser} pageTitle="Lộ trình Nghề nghiệp Logistics (19 Roadmaps)">
      <RoadmapExplorer
        roadmaps={roadmaps}
        selectedSlug={user?.selectedRoadmapSlug || null}
        loggedIn={Boolean(user)}
      />
    </AppShell>
  );
}

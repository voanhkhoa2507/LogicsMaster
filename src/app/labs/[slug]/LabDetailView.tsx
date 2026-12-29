'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { LabWorkspaceClient } from '@/components/labs/LabWorkspaceClient';
import { useAuth } from '@/context/AuthContext';
import { LAB_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';
import type { LabFieldRule } from '@/lib/lab-grader';

export function LabDetailView({ slug }: { slug: string }) {
  const { user, navUser, labSubmissions } = useAuth();
  const lab = LAB_BY_SLUG.get(slug);

  if (!lab) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy Lab">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy bài Lab. <Link href="/labs" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  const subs = labSubmissions.filter((s) => s.labId === lab.id);
  const initialBestScore = subs.length > 0 ? Math.max(...subs.map((s) => s.score)) : null;

  return (
    <AppShell user={navUser} fullBleed pageTitle={`${lab.code} · ${lab.titleVi}`}>
      <LabWorkspaceClient
        loggedIn={Boolean(user)}
        initialAttempts={subs.length}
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

'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { CaseStudyClient } from '@/components/cases/CaseStudyClient';
import { useAuth } from '@/context/AuthContext';
import { CASE_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

export function CaseDetailView({ slug }: { slug: string }) {
  const { user, navUser } = useAuth();
  const cs = CASE_BY_SLUG.get(slug);

  if (!cs) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy Case Study">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy tình huống. <Link href="/cases" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell user={navUser} pageTitle={`${cs.code} · ${cs.titleVi}`}>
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

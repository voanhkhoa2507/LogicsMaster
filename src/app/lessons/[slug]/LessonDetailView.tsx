'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { LessonReaderClient } from '@/components/lessons/LessonReaderClient';
import { useAuth } from '@/context/AuthContext';
import { LESSON_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

function ReturnToSimBanner() {
  const params = useSearchParams();
  const returnTo = params.get('returnTo');
  if (!returnTo || !returnTo.startsWith('/')) return null;
  return (
    <div className="mb-4 flex items-center justify-between gap-2 rounded-md border border-petrol-300 bg-petrol-50 px-4 py-2 text-xs text-petrol-900 dark:border-petrol-800 dark:bg-petrol-950/40 dark:text-petrol-200">
      <span>Bạn đang xem lý thuyết liên kết từ một phòng mô phỏng thực hành.</span>
      <Link href={returnTo} className="inline-flex items-center gap-1 font-bold text-petrol-700 hover:underline dark:text-petrol-300 shrink-0">
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại đúng bước mô phỏng
      </Link>
    </div>
  );
}

export function LessonDetailView({ slug }: { slug: string }) {
  const { user, navUser, lessonProgress, lessonBookmarks, lessonNotes } = useAuth();
  const lesson = LESSON_BY_SLUG.get(slug);

  if (!lesson) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy bài học">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy bài học. <Link href="/courses" className="text-petrol-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  const completed = lessonProgress.some((p) => p.lessonId === lesson.id && p.status === 'COMPLETED');
  const bookmarked = lessonBookmarks.some((b) => b.lessonId === lesson.id);
  const noteContent = lessonNotes.find((n) => n.lessonId === lesson.id)?.content || '';

  return (
    <AppShell user={navUser} pageTitle={lesson.titleVi}>
      <Suspense fallback={null}>
        <ReturnToSimBanner />
      </Suspense>
      <LessonReaderClient
        key={`${lesson.id}-${user?.id || 'guest'}-${completed}-${bookmarked}`}
        loggedIn={Boolean(user)}
        initialCompleted={completed}
        initialBookmarked={bookmarked}
        initialNote={noteContent}
        lesson={{
          id: lesson.id,
          slug: lesson.slug,
          titleVi: lesson.titleVi,
          titleEn: lesson.titleEn,
          blueprintCode: lesson.blueprintCode,
          estimatedMinutes: lesson.estimatedMinutes,
          domain: lesson.courseDomain,
          courseSlug: lesson.courseSlug,
          courseTitleVi: lesson.courseTitleVi,
          objectives: safeJsonParse(lesson.objectivesJson, []),
          foundationVi: lesson.foundationVi,
          internationalStdVi: lesson.internationalStdVi,
          vietnamPracticeVi: lesson.vietnamPracticeVi,
          vietnamUpdatedDate: lesson.vietnamUpdatedDate,
          extendedInsightVi: lesson.extendedInsightVi,
          examples: safeJsonParse(lesson.examplesJson, []),
          workflowSteps: safeJsonParse(lesson.workflowStepsJson, []),
          terminology: safeJsonParse(lesson.terminologyJson, []),
          diagramConfig: safeJsonParse(lesson.diagramConfigJson, { type: 'SHIPMENT_FLOW', title: '', caption: '' }),
          mindmap: safeJsonParse(lesson.mindmapJson, { root: lesson.titleVi, branches: [] }),
          exercises: safeJsonParse(lesson.exercisesJson, []),
          inlineQuiz: safeJsonParse(lesson.inlineQuizJson, []),
          references: safeJsonParse(lesson.referencesJson, []),
          relatedLabSlug: lesson.relatedLabSlug,
          relatedCaseSlug: lesson.relatedCaseSlug,
          xpReward: lesson.xpReward,
        }}
      />
    </AppShell>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { LessonReaderClient } from '@/components/lessons/LessonReaderClient';
import { useAuth } from '@/context/AuthContext';
import { LESSON_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

export function LessonDetailView({ slug }: { slug: string }) {
  const { user, navUser, lessonProgress, lessonBookmarks, lessonNotes } = useAuth();
  const lesson = LESSON_BY_SLUG.get(slug);

  if (!lesson) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy bài học">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy bài học. <Link href="/courses" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  const completed = lessonProgress.some((p) => p.lessonId === lesson.id && p.status === 'COMPLETED');
  const bookmarked = lessonBookmarks.some((b) => b.lessonId === lesson.id);
  const noteContent = lessonNotes.find((n) => n.lessonId === lesson.id)?.content || '';

  return (
    <AppShell user={navUser} pageTitle={lesson.titleVi}>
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

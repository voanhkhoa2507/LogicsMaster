import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { LessonReaderClient } from '@/components/lessons/LessonReaderClient';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, lesson] = await Promise.all([
    getCurrentUser(),
    prisma.lesson.findUnique({
      where: { slug },
      include: { chapter: { include: { course: true } } },
    }),
  ]);

  if (!lesson) notFound();

  let completed = false;
  let bookmarked = false;
  let noteContent = '';

  if (user) {
    const [prog, bm, note] = await Promise.all([
      prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      }),
      prisma.lessonBookmark.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      }),
      prisma.lessonNote.findUnique({
        where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      }),
    ]);
    completed = prog?.status === 'COMPLETED';
    bookmarked = Boolean(bm);
    noteContent = note?.content || '';
  }

  return (
    <AppShell user={user} pageTitle={lesson.titleVi}>
      <LessonReaderClient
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
          domain: lesson.chapter.course.domain,
          courseSlug: lesson.chapter.course.slug,
          courseTitleVi: lesson.chapter.course.titleVi,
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

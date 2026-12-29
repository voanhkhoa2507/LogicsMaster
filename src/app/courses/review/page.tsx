import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { ReviewCenterClient } from '@/components/lessons/ReviewCenterClient';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ReviewCenterPage() {
  const user = await getCurrentUser();
  const lessons = await prisma.lesson.findMany({
    include: { chapter: { include: { course: true } } },
  });

  const glossary: Array<{ en: string; vi: string; desc: string; domain: string }> = [];
  for (const l of lessons) {
    const terms = safeJsonParse<Array<{ en: string; vi: string; desc: string }>>(l.terminologyJson, []);
    for (const t of terms) {
      glossary.push({ ...t, domain: l.chapter.course.domain });
    }
  }

  let initialCards: Array<{
    id: string;
    termEn: string;
    termVi: string;
    definitionVi: string;
    domain: string;
    lessonSlug: string | null;
    intervalDays: number;
    lastResult: string;
    nextReviewAt: string;
  }> = [];
  let wrongQuestions: Array<{
    id: string;
    promptVi: string;
    topic: string;
    explanationVi: string;
    relatedLessonSlug: string | null;
  }> = [];
  let staleLessons: Array<{ slug: string; titleVi: string; daysAgo: number; quizScore: number | null }> = [];

  if (user) {
    const [cards, attempts, progs] = await Promise.all([
      prisma.flashcardReview.findMany({
        where: { userId: user.id, nextReviewAt: { lte: new Date() } },
        orderBy: { nextReviewAt: 'asc' },
      }),
      prisma.examAttempt.findMany({
        where: { userId: user.id, status: 'SUBMITTED' },
        select: { wrongQuestionIdsJson: true },
      }),
      prisma.lessonProgress.findMany({
        where: { userId: user.id, status: 'COMPLETED' },
        include: { lesson: true },
      }),
    ]);

    initialCards = cards.map((c) => ({
      id: c.id,
      termEn: c.termEn,
      termVi: c.termVi,
      definitionVi: c.definitionVi,
      domain: c.domain,
      lessonSlug: c.lessonSlug,
      intervalDays: c.intervalDays,
      lastResult: c.lastResult,
      nextReviewAt: c.nextReviewAt.toISOString(),
    }));

    const wrongIds = Array.from(
      new Set(attempts.flatMap((a) => safeJsonParse<string[]>(a.wrongQuestionIdsJson, [])))
    );
    if (wrongIds.length > 0) {
      const qs = await prisma.question.findMany({ where: { id: { in: wrongIds } } });
      wrongQuestions = qs.map((q) => ({
        id: q.id,
        promptVi: q.promptVi,
        topic: q.topic,
        explanationVi: q.explanationVi,
        relatedLessonSlug: q.relatedLessonSlug,
      }));
    }

    staleLessons = progs
      .map((p) => ({
        slug: p.lesson.slug,
        titleVi: p.lesson.titleVi,
        daysAgo: Math.max(
          0,
          Math.floor((Date.now() - (p.completedAt || p.updatedAt).getTime()) / (24 * 60 * 60 * 1000))
        ),
        quizScore: p.quizScore,
      }))
      .filter((p) => p.daysAgo >= 7 || (p.quizScore !== null && p.quizScore < 75));
  }

  return (
    <AppShell user={user} pageTitle="Ôn tập Spaced Repetition & Glossary">
      <ReviewCenterClient
        loggedIn={Boolean(user)}
        initialCards={initialCards}
        wrongQuestions={wrongQuestions}
        staleLessons={staleLessons}
        glossary={glossary}
      />
    </AppShell>
  );
}

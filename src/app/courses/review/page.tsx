'use client';

import React, { useMemo } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ReviewCenterClient } from '@/components/lessons/ReviewCenterClient';
import { useAuth } from '@/context/AuthContext';
import { STATIC_LESSONS, LESSON_BY_ID } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

export default function ReviewCenterPage() {
  const { user, navUser, flashcardReviews, examAttempts, lessonProgress, allQuestions } = useAuth();

  const glossary = useMemo(() => {
    const out: Array<{ en: string; vi: string; desc: string; domain: string }> = [];
    for (const l of STATIC_LESSONS) {
      const terms = safeJsonParse<Array<{ en: string; vi: string; desc: string }>>(l.terminologyJson, []);
      for (const t of terms) {
        out.push({ ...t, domain: l.courseDomain });
      }
    }
    return out;
  }, []);

  const initialCards = flashcardReviews
    .filter((c) => new Date(c.nextReviewAt).getTime() <= Date.now())
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt))
    .map((c) => {
      const lesson = LESSON_BY_ID.get(c.lessonId);
      return {
        id: c.id,
        termEn: c.termEn,
        termVi: c.termVi,
        definitionVi: c.definition,
        domain: lesson?.courseDomain || 'Logistics',
        lessonSlug: lesson?.slug || null,
        intervalDays: c.intervalDays,
        lastResult: c.repetitions > 0 ? 'GOOD' : 'NEW',
        nextReviewAt: c.nextReviewAt,
      };
    });

  const wrongIds = new Set(
    examAttempts
      .filter((a) => a.status !== 'IN_PROGRESS')
      .flatMap((a) => safeJsonParse<string[]>(a.wrongQuestionIdsJson, []))
  );
  const wrongQuestions = allQuestions
    .filter((q) => wrongIds.has(q.id))
    .map((q) => ({
      id: q.id,
      promptVi: q.promptVi,
      topic: q.topic,
      explanationVi: q.explanationVi,
      relatedLessonSlug: q.relatedLessonSlug,
    }));

  const staleLessons = lessonProgress
    .filter((p) => p.status === 'COMPLETED')
    .map((p) => {
      const lesson = LESSON_BY_ID.get(p.lessonId);
      if (!lesson) return null;
      const refTime = new Date(p.completedAt || p.updatedAt).getTime();
      const daysAgo = Math.max(0, Math.floor((Date.now() - refTime) / (24 * 60 * 60 * 1000)));
      return { slug: lesson.slug, titleVi: lesson.titleVi, daysAgo, quizScore: p.quizScore };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))
    .filter((p) => p.daysAgo >= 7 || (p.quizScore !== null && p.quizScore < 75));

  return (
    <AppShell user={navUser} pageTitle="Ôn tập Spaced Repetition & Glossary">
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

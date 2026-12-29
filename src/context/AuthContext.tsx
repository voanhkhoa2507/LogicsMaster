'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getClientAuth } from '@/lib/firebase-client';
import {
  loadUserDataBundle,
  loadCmsBundle,
  type UserDataBundle,
  type CmsBundle,
} from '@/lib/client-store';
import {
  STATIC_COURSES,
  STATIC_EXAMS,
  STATIC_QUESTIONS,
  applyExamOverrides,
  type StaticCourse,
  type StaticQuestion,
  type StaticExam,
} from '@/lib/curriculum';
import type { NavUser } from '@/components/layout/AppShell';
import type {
  UserProfile,
  UserBadge,
  LessonProgressItem,
  LessonNoteItem,
  LessonBookmarkItem,
  FlashcardReviewItem,
  LabSubmissionItem,
  CaseAttemptItem,
  ExamAttemptItem,
  SimulationSessionItem,
  CmsExamOverride,
} from '@/lib/types';

interface AuthContextValue {
  loading: boolean;
  user: UserProfile | null;
  navUser: NavUser | null;
  badges: UserBadge[];
  lessonProgress: LessonProgressItem[];
  lessonNotes: LessonNoteItem[];
  lessonBookmarks: LessonBookmarkItem[];
  flashcardReviews: FlashcardReviewItem[];
  labSubmissions: LabSubmissionItem[];
  caseAttempts: CaseAttemptItem[];
  examAttempts: ExamAttemptItem[];
  simulationSessions: SimulationSessionItem[];
  allCourses: StaticCourse[];
  allQuestions: StaticQuestion[];
  allExams: StaticExam[];
  examOverrides: Record<string, CmsExamOverride>;
  refreshUserData: () => Promise<void>;
  refreshCms: () => Promise<void>;
  patchProfileLocal: (patch: Partial<UserProfile>) => void;
  upsertProgressLocal: (item: LessonProgressItem, xpDelta?: number, newBadge?: UserBadge | null) => void;
  toggleBookmarkLocal: (lessonId: string, bookmarked: boolean, item?: LessonBookmarkItem) => void;
  upsertNoteLocal: (item: LessonNoteItem) => void;
  upsertFlashcardLocal: (item: FlashcardReviewItem) => void;
  addLabSubmissionLocal: (item: LabSubmissionItem, xpDelta?: number, newBadge?: UserBadge | null) => void;
  addCaseAttemptLocal: (item: CaseAttemptItem, xpDelta?: number) => void;
  upsertExamAttemptLocal: (item: ExamAttemptItem, xpDelta?: number) => void;
  upsertSimulationSessionLocal: (item: SimulationSessionItem) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const EMPTY_CMS: CmsBundle = { extraCourses: [], extraQuestions: [], examOverrides: {} };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [bundle, setBundle] = useState<UserDataBundle | null>(null);
  const [cms, setCms] = useState<CmsBundle>(EMPTY_CMS);

  const refreshCms = useCallback(async () => {
    const data = await loadCmsBundle();
    setCms(data);
  }, []);

  const refreshUserData = useCallback(async () => {
    const auth = getClientAuth();
    const fbUser = auth.currentUser;
    if (!fbUser) {
      setBundle(null);
      return;
    }
    const data = await loadUserDataBundle(fbUser.uid, fbUser.email || '', fbUser.displayName);
    setBundle(data);
  }, []);

  useEffect(() => {
    refreshCms().catch(() => {});
    const auth = getClientAuth();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setBundle(null);
        setLoading(false);
        return;
      }
      try {
        const data = await loadUserDataBundle(fbUser.uid, fbUser.email || '', fbUser.displayName);
        setBundle(data);
      } catch (err) {
        console.error('Failed loading user data:', err);
        setBundle(null);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [refreshCms]);

  const patchProfileLocal = useCallback((patch: Partial<UserProfile>) => {
    setBundle((prev) => (prev ? { ...prev, profile: { ...prev.profile, ...patch } } : prev));
  }, []);

  const upsertProgressLocal = useCallback(
    (item: LessonProgressItem, xpDelta = 0, newBadge?: UserBadge | null) => {
      setBundle((prev) => {
        if (!prev) return prev;
        const filtered = prev.lessonProgress.filter((p) => p.lessonId !== item.lessonId);
        const badges =
          newBadge && !prev.badges.some((b) => b.code === newBadge.code)
            ? [newBadge, ...prev.badges]
            : prev.badges;
        return {
          ...prev,
          profile: { ...prev.profile, xp: prev.profile.xp + xpDelta },
          lessonProgress: [item, ...filtered],
          badges,
        };
      });
    },
    []
  );

  const toggleBookmarkLocal = useCallback(
    (lessonId: string, bookmarked: boolean, item?: LessonBookmarkItem) => {
      setBundle((prev) => {
        if (!prev) return prev;
        const filtered = prev.lessonBookmarks.filter((b) => b.lessonId !== lessonId);
        return {
          ...prev,
          lessonBookmarks: bookmarked && item ? [item, ...filtered] : filtered,
        };
      });
    },
    []
  );

  const upsertNoteLocal = useCallback((item: LessonNoteItem) => {
    setBundle((prev) => {
      if (!prev) return prev;
      const filtered = prev.lessonNotes.filter((n) => n.lessonId !== item.lessonId);
      return { ...prev, lessonNotes: [item, ...filtered] };
    });
  }, []);

  const upsertFlashcardLocal = useCallback((item: FlashcardReviewItem) => {
    setBundle((prev) => {
      if (!prev) return prev;
      const filtered = prev.flashcardReviews.filter((f) => f.id !== item.id);
      return {
        ...prev,
        profile: { ...prev.profile, xp: prev.profile.xp + 5 },
        flashcardReviews: [item, ...filtered],
      };
    });
  }, []);

  const addLabSubmissionLocal = useCallback(
    (item: LabSubmissionItem, xpDelta = 0, newBadge?: UserBadge | null) => {
      setBundle((prev) => {
        if (!prev) return prev;
        const badges =
          newBadge && !prev.badges.some((b) => b.code === newBadge.code)
            ? [newBadge, ...prev.badges]
            : prev.badges;
        return {
          ...prev,
          profile: { ...prev.profile, xp: prev.profile.xp + xpDelta },
          labSubmissions: [item, ...prev.labSubmissions],
          badges,
        };
      });
    },
    []
  );

  const addCaseAttemptLocal = useCallback((item: CaseAttemptItem, xpDelta = 0) => {
    setBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile: { ...prev.profile, xp: prev.profile.xp + xpDelta },
        caseAttempts: [item, ...prev.caseAttempts],
      };
    });
  }, []);

  const upsertExamAttemptLocal = useCallback((item: ExamAttemptItem, xpDelta = 0) => {
    setBundle((prev) => {
      if (!prev) return prev;
      const filtered = prev.examAttempts.filter((a) => a.id !== item.id);
      return {
        ...prev,
        profile: { ...prev.profile, xp: prev.profile.xp + xpDelta },
        examAttempts: [item, ...filtered],
      };
    });
  }, []);

  const upsertSimulationSessionLocal = useCallback((item: SimulationSessionItem) => {
    setBundle((prev) => {
      if (!prev) return prev;
      const filtered = prev.simulationSessions.filter((s) => s.scenarioId !== item.scenarioId);
      return {
        ...prev,
        simulationSessions: [item, ...filtered],
      };
    });
  }, []);

  const allCourses = useMemo(
    () => [...STATIC_COURSES, ...cms.extraCourses],
    [cms.extraCourses]
  );
  const allQuestions = useMemo(
    () => [...STATIC_QUESTIONS, ...cms.extraQuestions],
    [cms.extraQuestions]
  );
  const allExams = useMemo(
    () => applyExamOverrides(STATIC_EXAMS, cms.examOverrides),
    [cms.examOverrides]
  );

  const user = bundle?.profile ?? null;
  const navUser: NavUser | null = useMemo(
    () =>
      user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            xp: user.xp,
            streakDays: user.streakDays,
            selectedRoadmapSlug: user.selectedRoadmapSlug,
          }
        : null,
    [user]
  );

  const value: AuthContextValue = {
    loading,
    user,
    navUser,
    badges: bundle?.badges ?? [],
    lessonProgress: bundle?.lessonProgress ?? [],
    lessonNotes: bundle?.lessonNotes ?? [],
    lessonBookmarks: bundle?.lessonBookmarks ?? [],
    flashcardReviews: bundle?.flashcardReviews ?? [],
    labSubmissions: bundle?.labSubmissions ?? [],
    caseAttempts: bundle?.caseAttempts ?? [],
    examAttempts: bundle?.examAttempts ?? [],
    simulationSessions: bundle?.simulationSessions ?? [],
    allCourses,
    allQuestions,
    allExams,
    examOverrides: cms.examOverrides,
    refreshUserData,
    refreshCms,
    patchProfileLocal,
    upsertProgressLocal,
    toggleBookmarkLocal,
    upsertNoteLocal,
    upsertFlashcardLocal,
    addLabSubmissionLocal,
    addCaseAttemptLocal,
    upsertExamAttemptLocal,
    upsertSimulationSessionLocal,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

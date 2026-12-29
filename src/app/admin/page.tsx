'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { AdminClient } from '@/components/admin/AdminClient';
import { useAuth } from '@/context/AuthContext';
import { loadAdminBundle, downloadAdminLearnersCsv } from '@/lib/client-store';
import {
  STATIC_LESSONS,
  STATIC_LABS,
  STATIC_CASES,
  CASE_BY_ID,
} from '@/lib/curriculum';
import type {
  UserProfile,
  CaseAttemptItem,
  LessonProgressItem,
  LabSubmissionItem,
  ExamAttemptItem,
} from '@/lib/types';

export default function AdminPage() {
  const router = useRouter();
  const { loading, user, navUser, allCourses, allQuestions, allExams } = useAuth();
  const [adminData, setAdminData] = useState<{
    users: UserProfile[];
    caseAttempts: CaseAttemptItem[];
    progress: LessonProgressItem[];
    labSubmissions: LabSubmissionItem[];
    examAttempts: ExamAttemptItem[];
  } | null>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user && user.role === 'LEARNER') {
      router.replace('/dashboard');
      return;
    }
    if (user && (user.role === 'ADMIN' || user.role === 'INSTRUCTOR')) {
      loadAdminBundle()
        .then((res) => setAdminData(res))
        .finally(() => setFetching(false));
    }
  }, [loading, router, user]);

  if (loading || fetching || !user || user.role === 'LEARNER') {
    return (
      <AppShell user={navUser} pageTitle="Quản trị Hệ thống & CMS">
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Đang tải bảng điều khiển Quản trị...
        </div>
      </AppShell>
    );
  }

  const users = adminData?.users || [user];
  const userMap = new Map(users.map((u) => [u.id, u]));
  const caseQueue = (adminData?.caseAttempts || []).map((c) => ({
    id: c.id,
    userName: userMap.get(c.userId)?.name || 'Học viên',
    caseTitle: CASE_BY_ID.get(c.caseStudyId)?.titleVi || c.caseStudyId,
    writtenAnalysis: c.writtenAnalysis,
    autoScore: c.autoScore,
    instructorScore: c.instructorScore,
    instructorFeedback: c.instructorFeedback,
  }));

  return (
    <AppShell user={navUser} pageTitle="Quản trị Hệ thống & CMS">
      <AdminClient
        role={user.role as 'ADMIN' | 'INSTRUCTOR'}
        stats={{
          users: users.length,
          courses: allCourses.length,
          lessons: STATIC_LESSONS.length,
          questions: allQuestions.length,
          labs: STATIC_LABS.length,
          cases: STATIC_CASES.length,
          exams: allExams.length,
        }}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: u.active,
          xp: u.xp,
          selectedRoadmapSlug: u.selectedRoadmapSlug,
        }))}
        exams={allExams.map((e) => ({
          id: e.id,
          slug: e.slug,
          titleVi: e.titleVi,
          timeLimitMinutes: e.timeLimitMinutes,
          passingPercent: e.passingPercent,
          maxAttempts: e.maxAttempts,
          isPublished: e.isPublished,
          questionCount: e.questionIds.length,
        }))}
        caseQueue={caseQueue}
        onExportCsv={() =>
          downloadAdminLearnersCsv(
            users,
            adminData?.progress || [],
            adminData?.labSubmissions || [],
            adminData?.examAttempts || []
          )
        }
      />
    </AppShell>
  );
}

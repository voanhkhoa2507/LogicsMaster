import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { AdminClient } from '@/components/admin/AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN' && user.role !== 'INSTRUCTOR') {
    redirect('/dashboard');
  }

  const [
    userCount,
    courseCount,
    lessonCount,
    questionCount,
    labCount,
    caseCount,
    examCount,
    users,
    exams,
    caseAttempts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.question.count(),
    prisma.lab.count(),
    prisma.caseStudy.count(),
    prisma.exam.count(),
    prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.exam.findMany({ include: { _count: { select: { questions: true } } } }),
    prisma.caseAttempt.findMany({
      orderBy: { submittedAt: 'desc' },
      take: 30,
      include: { user: { select: { name: true } }, caseStudy: { select: { titleVi: true } } },
    }),
  ]);

  return (
    <AppShell user={user} pageTitle="Quản trị CMS & Đánh giá (Admin/Instructor)">
      <AdminClient
        role={user.role as 'ADMIN' | 'INSTRUCTOR'}
        stats={{
          users: userCount,
          courses: courseCount,
          lessons: lessonCount,
          questions: questionCount,
          labs: labCount,
          cases: caseCount,
          exams: examCount,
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
        exams={exams.map((e) => ({
          id: e.id,
          slug: e.slug,
          titleVi: e.titleVi,
          timeLimitMinutes: e.timeLimitMinutes,
          passingPercent: e.passingPercent,
          maxAttempts: e.maxAttempts,
          isPublished: e.isPublished,
          questionCount: e._count.questions,
        }))}
        caseQueue={caseAttempts.map((ca) => ({
          id: ca.id,
          userName: ca.user.name,
          caseTitle: ca.caseStudy.titleVi,
          writtenAnalysis: ca.writtenAnalysis,
          autoScore: ca.autoScore,
          instructorScore: ca.instructorScore,
          instructorFeedback: ca.instructorFeedback,
        }))}
      />
    </AppShell>
  );
}

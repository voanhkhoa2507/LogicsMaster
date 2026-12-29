import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, course] = await Promise.all([
    getCurrentUser(),
    prisma.course.findUnique({
      where: { slug },
      include: {
        chapters: {
          orderBy: { orderIndex: 'asc' },
          include: { lessons: { orderBy: { orderIndex: 'asc' } } },
        },
      },
    }),
  ]);

  if (!course) notFound();

  const completedSet = new Set<string>();
  if (user) {
    const progs = await prisma.lessonProgress.findMany({
      where: { userId: user.id, status: 'COMPLETED' },
      select: { lessonId: true },
    });
    for (const p of progs) completedSet.add(p.lessonId);
  }

  return (
    <AppShell user={user} pageTitle={course.titleVi}>
      <div className="space-y-6">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Thư viện Giáo trình
        </Link>

        <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-[#0e3f52] p-6 text-white">
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="badge bg-teal-500/20 text-teal-300 border border-teal-400/30">{course.domain}</span>
            <span className="badge bg-white/15 text-white">{course.level}</span>
            {safeJsonParse<string[]>(course.certTagsJson, []).map((t) => (
              <span key={t} className="badge bg-amber-400/20 text-amber-200 font-mono">{t}</span>
            ))}
          </div>
          <h1 className="text-2xl font-extrabold">{course.titleVi}</h1>
          <p className="text-sm text-teal-200 mt-0.5">{course.titleEn}</p>
          <p className="text-sm text-slate-200 mt-3 max-w-3xl">{course.summaryVi}</p>
        </div>

        <div className="space-y-4">
          {course.chapters.map((ch: any) => (
            <div key={ch.id} className="card-surface overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-[#1e314b] dark:bg-[#0f223b]">
                <div className="font-mono text-[11px] font-bold text-teal-600 dark:text-teal-400">{ch.code}</div>
                <h2 className="text-base font-bold text-navy-900 dark:text-white">{ch.titleVi}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{ch.descriptionVi}</p>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                {ch.lessons.map((l: any) => {
                  const isDone = completedSet.has(l.id);
                  return (
                    <Link
                      key={l.id}
                      href={`/lessons/${l.slug}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-teal-50/40 dark:hover:bg-[#11233c] transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isDone ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <BookOpen className="h-5 w-5 text-teal-600 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-navy-900 dark:text-white truncate">{l.titleVi}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {l.blueprintCode} · {l.titleEn}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-xs">
                        <span className="hidden sm:inline-flex items-center gap-1 font-mono text-slate-500">
                          <Clock className="h-3.5 w-3.5" /> {l.estimatedMinutes}m
                        </span>
                        <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                          +{l.xpReward} XP
                        </span>
                        <ArrowRight className="h-4 w-4 text-teal-600" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

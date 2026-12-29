import Link from 'next/link';
import { BookOpen, Clock, CheckCircle2, ArrowRight, RotateCw, Layers } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const [user, courses] = await Promise.all([
    getCurrentUser(),
    prisma.course.findMany({
      where: { published: true },
      orderBy: [{ termNumber: 'asc' }, { orderIndex: 'asc' }],
      include: {
        chapters: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: { orderBy: { orderIndex: 'asc' }, select: { id: true, slug: true, titleVi: true, estimatedMinutes: true } },
          },
        },
      },
    }),
  ]);

  const completedSet = new Set<string>();
  if (user) {
    const progs = await prisma.lessonProgress.findMany({
      where: { userId: user.id, status: 'COMPLETED' },
      select: { lessonId: true },
    });
    for (const p of progs) completedSet.add(p.lessonId);
  }

  const terms = [1, 2, 3].map((num) => {
    const list = courses.filter((c) => c.termNumber === num);
    return {
      num,
      titleVi: list[0]?.termTitleVi || `Kỳ ${num}`,
      titleEn: list[0]?.termTitleEn || `Term ${num}`,
      color: num === 1 ? 'from-blue-600 to-navy-900' : num === 2 ? 'from-teal-600 to-navy-900' : 'from-signal-600 to-navy-900',
      courses: list,
    };
  });

  return (
    <AppShell user={user} pageTitle="Thư viện Giáo trình 3 Kỳ">
      <div className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="badge bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 mb-2">
              Ngành → Lĩnh vực → Kỳ học → Chương → Bài học 10 phần
            </span>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Hệ thống Giáo trình Logistics &amp; Chuỗi cung ứng
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Mỗi bài học phân tách rõ Chuẩn Quốc tế, Thực tiễn Việt Nam (kèm ngày cập nhật) và liên kết trực tiếp tới Phòng Lab thực hành.
            </p>
          </div>
          <Link href="/courses/review" className="btn-navy shrink-0">
            <RotateCw className="h-4 w-4" />
            Ôn tập Flashcards &amp; Glossary
          </Link>
        </div>

        {/* 3-Term Hardcover Summary Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {terms.map((t) => {
            const lessonTotal = t.courses.reduce(
              (s: number, c: any) => s + c.chapters.reduce((ss: number, ch: any) => ss + ch.lessons.length, 0),
              0
            );
            return (
              <a
                key={t.num}
                href={`#term-${t.num}`}
                className={`rounded-2xl bg-gradient-to-br ${t.color} p-5 text-white shadow-elevated hover:-translate-y-0.5 transition`}
              >
                <div className="font-mono text-xs opacity-80">GIÁO TRÌNH 0{t.num}</div>
                <div className="text-base font-extrabold mt-1">{t.titleVi}</div>
                <div className="text-[11px] opacity-80 mt-0.5">{t.titleEn}</div>
                <div className="mt-4 flex items-center gap-3 text-xs font-semibold">
                  <span className="rounded bg-white/15 px-2 py-0.5">{t.courses.length} khóa học</span>
                  <span className="rounded bg-white/15 px-2 py-0.5">{lessonTotal} bài học</span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Term Sections */}
        {terms.map((t) => (
          <section key={t.num} id={`term-${t.num}`} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-[#1e314b]">
              <Layers className="h-5 w-5 text-teal-600" />
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">{t.titleVi}</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {t.courses.map((course) => {
                const lessons = course.chapters.flatMap((ch: any) => ch.lessons);
                const done = lessons.filter((l: any) => completedSet.has(l.id)).length;
                const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;
                const certTags = safeJsonParse<string[]>(course.certTagsJson, []);

                return (
                  <div key={course.id} className="card-surface p-5 flex flex-col justify-between hover:border-teal-500/60 transition">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="badge bg-navy-50 text-navy-800 dark:bg-navy-800 dark:text-teal-300">
                          {course.domain}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {course.estimatedHours}h
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-navy-900 dark:text-white">{course.titleVi}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {course.summaryVi}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {certTags.map((tag) => (
                          <span key={tag} className="font-mono text-[10px] rounded border border-teal-200 bg-teal-50/70 px-1.5 py-0.5 text-teal-800 dark:border-teal-700/50 dark:bg-teal-900/20 dark:text-teal-300">
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Quick Lesson Links */}
                      <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 dark:border-[#1e314b]">
                        {lessons.map((l: any) => (
                          <Link
                            key={l.id}
                            href={`/lessons/${l.slug}`}
                            className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-[#11233c] transition"
                          >
                            <span className="flex items-center gap-2 truncate text-navy-800 dark:text-slate-200">
                              {completedSet.has(l.id) ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                              ) : (
                                <BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              )}
                              <span className="truncate">{l.titleVi}</span>
                            </span>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">{l.estimatedMinutes}m</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] space-y-2">
                      <div className="flex justify-between text-[11px] font-medium text-slate-500">
                        <span>Tiến độ khóa học</span>
                        <span className="font-mono font-bold text-teal-600">{done}/{lessons.length} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <Link href={`/courses/${course.slug}`} className="btn-primary w-full py-2 text-xs mt-1">
                        Xem đề cương khóa học <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}

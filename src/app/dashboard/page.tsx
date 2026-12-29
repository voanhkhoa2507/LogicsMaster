import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  BookOpen,
  FlaskConical,
  Briefcase,
  ClipboardCheck,
  Flame,
  Zap,
  Award,
  ArrowRight,
  AlertTriangle,
  PlayCircle,
  Clock,
  Target,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { CompetencyRadarChart, StudyTrendChart } from '@/components/charts/AnalyticsCharts';
import { computeLevelFromXp, safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [
    badges,
    completedLessons,
    inProgressLesson,
    totalLessons,
    labSubmissions,
    totalLabs,
    caseAttempts,
    totalCases,
    examAttempts,
    activeExam,
    dueCardsCount,
    selectedRoadmap,
  ] = await Promise.all([
    prisma.userBadge.findMany({ where: { userId: user.id }, orderBy: { earnedAt: 'desc' } }),
    prisma.lessonProgress.findMany({
      where: { userId: user.id, status: 'COMPLETED' },
      include: { lesson: { include: { chapter: { include: { course: true } } } } },
    }),
    prisma.lessonProgress.findFirst({
      where: { userId: user.id, status: 'IN_PROGRESS' },
      include: { lesson: true },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.lesson.count(),
    prisma.labSubmission.findMany({
      where: { userId: user.id },
      include: { lab: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.lab.count(),
    prisma.caseAttempt.findMany({
      where: { userId: user.id },
      include: { caseStudy: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.caseStudy.count(),
    prisma.examAttempt.findMany({
      where: { userId: user.id, status: 'SUBMITTED' },
      include: { exam: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.examAttempt.findFirst({
      where: { userId: user.id, status: 'IN_PROGRESS', expiresAt: { gt: new Date() } },
      include: { exam: true },
      orderBy: { startedAt: 'desc' },
    }),
    prisma.flashcardReview.count({
      where: { userId: user.id, nextReviewAt: { lte: new Date() } },
    }),
    user.selectedRoadmapSlug
      ? prisma.roadmap.findUnique({
          where: { slug: user.selectedRoadmapSlug },
          include: { stages: { orderBy: { level: 'asc' } } },
        })
      : Promise.resolve(null),
  ]);

  const passedLabIds = new Set(labSubmissions.filter((l) => l.passed).map((l) => l.labId));
  const uniqueCases = new Set(caseAttempts.map((c) => c.caseStudyId));
  const avgExamScore =
    examAttempts.length > 0
      ? Math.round(examAttempts.reduce((s, a) => s + a.scorePercent, 0) / examAttempts.length)
      : 0;

  const studyHours = (user.studyMinutes / 60).toFixed(1);
  const weeklyPct = Math.min(100, Math.round((Number(studyHours) / Math.max(1, user.weeklyGoalHours)) * 100));
  const lvl = computeLevelFromXp(user.xp);

  // Domain competency aggregation from exam topics + labs
  const domainScores: Record<string, number[]> = {
    Incoterms: [],
    'Ocean Freight': [],
    'Air Freight': [],
    Customs: [],
    Warehouse: [],
    'Supply Chain': [],
  };
  for (const l of labSubmissions) {
    const key = l.lab.domain === 'Documentation' ? 'Incoterms' : l.lab.domain === 'Freight Forwarding' ? 'Ocean Freight' : l.lab.domain;
    if (domainScores[key]) domainScores[key].push(l.score);
  }
  for (const a of examAttempts) {
    const tb = safeJsonParse<Array<{ domain: string; pct: number }>>(a.topicBreakdownJson, []);
    for (const t of tb) {
      if (domainScores[t.domain]) domainScores[t.domain].push(t.pct);
    }
  }
  const radarData = Object.entries(domainScores).map(([label, arr]) => ({
    label: label.replace(' Freight', ''),
    score: arr.length > 0 ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : 35,
  }));

  const weakTopics = radarData.filter((d) => d.score < 65).slice(0, 3);
  const trendPoints =
    examAttempts.length > 0
      ? examAttempts
          .slice(0, 6)
          .reverse()
          .map((a, i) => ({ label: `Lần ${i + 1}`, score: a.scorePercent }))
      : [
          { label: 'Lab 1', score: labSubmissions[0]?.score || 0 },
        ];

  return (
    <AppShell user={user} pageTitle="Dashboard Học tập Cá nhân">
      <div className="space-y-6">
        {/* Welcome + Resume Learning ("Đang học dở") Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-[#0e3f52] p-6 text-white shadow-elevated">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-300">
                <Flame className="h-4 w-4 text-signal-400" />
                <span>Chuỗi {user.streakDays} ngày học liên tiếp · Cấp {lvl.level}: {lvl.titleVi}</span>
              </div>
              <h1 className="text-2xl font-extrabold">Xin chào, {user.name}!</h1>
              <p className="text-sm text-slate-300">
                Mục tiêu hiện tại: <strong className="text-white">{selectedRoadmap?.titleVi || user.careerGoal || 'Freight Forwarding'}</strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {activeExam && (
                <Link
                  href={`/exams/attempts/${activeExam.id}/take`}
                  className="inline-flex items-center gap-2 rounded-lg bg-signal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-signal-700 transition"
                >
                  <PlayCircle className="h-4 w-4" />
                  Tiếp tục bài thi đang dở
                </Link>
              )}
              {inProgressLesson ? (
                <Link
                  href={`/lessons/${inProgressLesson.lesson.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-400 transition"
                >
                  <PlayCircle className="h-4 w-4" />
                  Học tiếp: {inProgressLesson.lesson.titleVi.slice(0, 28)}...
                </Link>
              ) : (
                <Link href="/courses" className="btn-primary">
                  Bắt đầu bài học mới <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="mt-5 grid sm:grid-cols-2 gap-4 pt-4 border-t border-white/15">
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Tiến độ XP lên Cấp {lvl.level + 1}</span>
                <span className="font-mono font-bold text-teal-300">{user.xp} / {lvl.nextLevelXp} XP</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-teal-400 rounded-full" style={{ width: `${lvl.progressPct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-300 mb-1">
                <span>Mục tiêu tuần ({user.weeklyGoalHours}h)</span>
                <span className="font-mono font-bold text-amber-300">{studyHours}h ({weeklyPct}%)</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full" style={{ width: `${weeklyPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          {[
            { label: 'Tổng giờ học', value: `${studyHours}h`, sub: `Mục tiêu ${user.weeklyGoalHours}h/tuần`, icon: Clock, color: 'text-sky-600' },
            { label: 'Bài học xong', value: `${completedLessons.length}/${totalLessons}`, sub: 'Giáo trình 10 phần', icon: BookOpen, color: 'text-teal-600' },
            { label: 'Lab đạt chuẩn', value: `${passedLabIds.size}/${totalLabs}`, sub: `${labSubmissions.length} lượt nộp`, icon: FlaskConical, color: 'text-signal-600' },
            { label: 'Case đã giải', value: `${uniqueCases.size}/${totalCases}`, sub: 'Rubric đa tiêu chí', icon: Briefcase, color: 'text-indigo-600' },
            { label: 'Điểm thi TB', value: `${avgExamScore}%`, sub: `${examAttempts.length} bài đã nộp`, icon: ClipboardCheck, color: 'text-emerald-600' },
            { label: 'Thẻ cần ôn', value: `${dueCardsCount}`, sub: 'Spaced Repetition', icon: Zap, color: 'text-amber-600' },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="card-surface p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{k.label}</span>
                  <Icon className={`h-4 w-4 ${k.color}`} />
                </div>
                <div className="font-mono text-2xl font-extrabold text-navy-900 dark:text-white">{k.value}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{k.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">Biểu đồ Năng lực Chuyên môn</h2>
              <Link href="/analytics" className="text-xs font-semibold text-teal-600 hover:underline">Chi tiết →</Link>
            </div>
            <CompetencyRadarChart data={radarData} />
          </div>

          <div className="lg:col-span-7 card-surface p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Tiến bộ Điểm Thi / Lab theo Thời gian</h2>
                <Link href="/exams" className="text-xs font-semibold text-teal-600 hover:underline">Lịch sử thi →</Link>
              </div>
              <StudyTrendChart points={trendPoints} />
            </div>

            {weakTopics.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-700/40 dark:bg-amber-900/20">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-200 mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Chủ đề cần củng cố ưu tiên (dưới 65%):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {weakTopics.map((w) => (
                    <Link
                      key={w.label}
                      href="/courses/review"
                      className="inline-flex items-center gap-1 rounded-full bg-white border border-amber-300 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:bg-navy-900 dark:text-amber-200 dark:border-amber-600"
                    >
                      {w.label} ({w.score}%) →
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Active Roadmap + Badges */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 card-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-600" />
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                  Lộ trình Trọng tâm: {selectedRoadmap?.titleVi || 'Chưa chọn'}
                </h2>
              </div>
              <Link href={selectedRoadmap ? `/roadmaps/${selectedRoadmap.slug}` : '/roadmaps'} className="text-xs font-semibold text-teal-600 hover:underline">
                Mở sơ đồ L0–L6 →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {(selectedRoadmap?.stages || []).slice(0, 4).map((st: any) => {
                const unlocked = user.xp >= st.unlockMinXp;
                return (
                  <Link
                    key={st.id}
                    href={`/roadmaps/${selectedRoadmap!.slug}`}
                    className={`rounded-lg border p-3 transition ${
                      unlocked
                        ? 'border-teal-200 bg-teal-50/40 dark:border-teal-700/40 dark:bg-teal-900/15'
                        : 'border-slate-200 bg-slate-50 dark:border-[#233951] dark:bg-[#11233c]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold mb-1">
                      <span className={unlocked ? 'text-teal-700 dark:text-teal-300' : 'text-slate-500'}>{st.code}</span>
                      <span className={unlocked ? 'text-emerald-600' : 'text-slate-400'}>
                        {unlocked ? '✓ Sẵn sàng' : `Gợi ý ${st.unlockMinXp} XP`}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-navy-900 dark:text-white">{st.titleVi}</div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 card-surface p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Huy hiệu Thành tích ({badges.length})</h2>
              </div>
              <Link href="/courses/review" className="text-xs font-semibold text-teal-600 hover:underline">
                Ôn Flashcard →
              </Link>
            </div>
            {badges.length === 0 ? (
              <p className="text-xs text-slate-500">Hoàn thành bài học hoặc phòng Lab đầu tiên để mở khóa huy hiệu!</p>
            ) : (
              <div className="space-y-2.5">
                {badges.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-2.5 dark:border-[#1e314b] dark:bg-[#11233c]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                      <Award className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-navy-900 dark:text-white">{b.titleVi}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{b.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

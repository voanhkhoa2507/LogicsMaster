'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Workflow,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CompetencyRadarChart, StudyTrendChart } from '@/components/charts/AnalyticsCharts';
import { useAuth } from '@/context/AuthContext';
import {
  STATIC_LESSONS,
  STATIC_LABS,
  STATIC_CASES,
  ROADMAP_BY_SLUG,
  LESSON_BY_ID,
} from '@/lib/curriculum';
import { compute8DCompetency, COMPETENCY_8D_META } from '@/lib/simulation-engine';
import { getScenarioBySlug } from '@/lib/simulation-scenarios';
import { computeLevelFromXp } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const {
    loading,
    user,
    navUser,
    badges,
    lessonProgress,
    flashcardReviews,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
  } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <AppShell user={navUser} pageTitle="Control Tower Dashboard">
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Đang đồng bộ dữ liệu Control Tower...
        </div>
      </AppShell>
    );
  }

  const completedLessons = lessonProgress.filter((p) => p.status === 'COMPLETED');
  const inProgressRow = lessonProgress.find((p) => p.status === 'IN_PROGRESS') || null;
  const inProgressLesson = inProgressRow ? LESSON_BY_ID.get(inProgressRow.lessonId) : null;
  const latestSim = simulationSessions[0] || null;
  const latestScenario = latestSim ? getScenarioBySlug(latestSim.scenarioId) : null;

  const submittedExams = examAttempts.filter((a) => a.status !== 'IN_PROGRESS');
  const activeExam = examAttempts.find(
    (a) => a.status === 'IN_PROGRESS' && new Date(a.expiresAt).getTime() > Date.now()
  );
  const dueCardsCount = flashcardReviews.filter(
    (f) => new Date(f.nextReviewAt).getTime() <= Date.now()
  ).length;
  const selectedRoadmap = user.selectedRoadmapSlug
    ? ROADMAP_BY_SLUG.get(user.selectedRoadmapSlug) || null
    : null;

  const passedLabIds = new Set(labSubmissions.filter((l) => l.passed).map((l) => l.labId));
  const uniqueCases = new Set(caseAttempts.map((c) => c.caseStudyId));
  const avgExamScore =
    submittedExams.length > 0
      ? Math.round(submittedExams.reduce((s, a) => s + a.scorePercent, 0) / submittedExams.length)
      : 0;

  const studyHours = (user.studyMinutes / 60).toFixed(1);
  const weeklyPct = Math.min(100, Math.round((Number(studyHours) / Math.max(1, user.weeklyGoalHours)) * 100));
  const lvl = computeLevelFromXp(user.xp);

  const comp8d = compute8DCompetency({
    lessonProgress,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
    totalLessons: STATIC_LESSONS.length,
  });

  const radarData = COMPETENCY_8D_META.map((m) => ({
    label: m.labelEn.split(' ')[0],
    score: comp8d[m.key],
  }));

  const weakDimensions = COMPETENCY_8D_META.filter((m) => comp8d[m.key] < 60)
    .sort((a, b) => comp8d[a.key] - comp8d[b.key])
    .slice(0, 3);

  const trendPoints =
    submittedExams.length > 0
      ? submittedExams
          .slice(0, 6)
          .reverse()
          .map((a, i) => ({ label: `Lần ${i + 1}`, score: a.scorePercent }))
      : [{ label: 'Lab 1', score: labSubmissions[0]?.score || 0 }];

  return (
    <AppShell user={navUser} pageTitle="Control Tower Dashboard">
      <div className="space-y-5">
        {/* Control Tower Editorial Command Header */}
        <div className="page-header-editorial">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                <span className="status-pill border-petrol-200 bg-petrol-50 text-petrol-800 dark:border-petrol-800 dark:bg-petrol-950/50 dark:text-petrol-300">
                  LV.{lvl.level} · {lvl.titleVi}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                  <Flame className="h-3.5 w-3.5" /> {user.streakDays} ngày liên tiếp
                </span>
                <span>·</span>
                <span>Mục tiêu: {selectedRoadmap?.titleVi || user.careerGoal || 'Freight Forwarding'}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white">
                Trung tâm Điều hành Học tập — {user.name}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeExam && (
                <Link
                  href={`/exams/take?id=${encodeURIComponent(activeExam.id)}`}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition"
                >
                  <PlayCircle className="h-4 w-4" />
                  Tiếp tục bài thi
                </Link>
              )}
              {latestScenario && latestSim && (
                <Link
                  href={`/${latestSim.scenarioType === 'LAB' ? 'labs' : 'cases'}/${latestSim.scenarioId}`}
                  className="btn-secondary text-xs"
                >
                  <Workflow className="h-3.5 w-3.5 text-petrol-600" />
                  Mô phỏng dở: {latestScenario.code}
                </Link>
              )}
              {inProgressLesson ? (
                <Link
                  href={`/lessons/${inProgressLesson.slug}`}
                  className="btn-primary text-xs"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Học tiếp: {inProgressLesson.titleVi.slice(0, 24)}...
                </Link>
              ) : (
                <Link href="/labs/enterprise-3pl-capstone-lab" className="btn-primary text-xs">
                  Mở 3PL Control Tower <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Tiến độ XP lên Cấp {lvl.level + 1}</span>
                <span className="font-mono font-bold tabular-nums text-petrol-700 dark:text-petrol-300">
                  {user.xp} / {lvl.nextLevelXp} XP
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-petrol-600 rounded-full" style={{ width: `${lvl.progressPct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                <span>Mục tiêu tuần ({user.weeklyGoalHours}h)</span>
                <span className="font-mono font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  {studyHours}h ({weeklyPct}%)
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${weeklyPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Tabular KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-px bg-[#dce2ea] border border-[#dce2ea] rounded-lg overflow-hidden dark:bg-slate-800 dark:border-slate-800">
          {[
            { label: 'Giờ học tích lũy', value: `${studyHours}h`, sub: `KPI ${user.weeklyGoalHours}h/tuần`, icon: Clock },
            { label: 'Bài học xong', value: `${completedLessons.length}/${STATIC_LESSONS.length}`, sub: 'Giáo trình 10 phần', icon: BookOpen },
            { label: 'Lab đạt chuẩn', value: `${passedLabIds.size}/${STATIC_LABS.length}`, sub: `${labSubmissions.length} lượt nộp`, icon: FlaskConical },
            { label: 'Case đã giải', value: `${uniqueCases.size}/${STATIC_CASES.length}`, sub: 'Rubric phân nhánh', icon: Briefcase },
            { label: 'Điểm thi TB', value: `${avgExamScore}%`, sub: `${submittedExams.length} bài đã nộp`, icon: ClipboardCheck },
            { label: 'Thẻ đến hạn', value: `${dueCardsCount}`, sub: 'Spaced Repetition', icon: Zap },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="bg-white p-3.5 dark:bg-[#0c1726]">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{k.label}</span>
                  <Icon className="h-3.5 w-3.5 text-petrol-600 dark:text-petrol-400" />
                </div>
                <div className="kpi-tabular text-2xl font-bold text-navy-900 dark:text-white mt-1">{k.value}</div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">{k.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Quick Launch Pilot Simulators */}
        <div className="grid md:grid-cols-3 gap-3">
          <Link href="/labs/ocean-shipping-ops-lab" className="card-surface p-4 hover:border-petrol-500 transition flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] font-bold text-petrol-600">LAB-SEA-01 · PILOT</span>
              <div className="text-sm font-bold text-navy-900 dark:text-white mt-0.5">Mô phỏng FCL 12 Bước</div>
              <p className="text-[11px] text-slate-500 mt-0.5">6 Swimlane · Physical/Info/Financial Flow</p>
            </div>
            <ArrowRight className="h-4 w-4 text-petrol-600 shrink-0 mt-1" />
          </Link>
          <Link href="/cases/ff-blank-sailing-delay" className="card-surface p-4 hover:border-amber-500 transition flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] font-bold text-amber-600">CASE-FF-01 · BRANCHING</span>
              <div className="text-sm font-bold text-navy-900 dark:text-white mt-0.5">Khủng hoảng Blank Sailing</div>
              <p className="text-[11px] text-slate-500 mt-0.5">4 nhánh quyết định đổi ETD, Chi phí &amp; L/C</p>
            </div>
            <ArrowRight className="h-4 w-4 text-amber-600 shrink-0 mt-1" />
          </Link>
          <Link href="/labs/enterprise-3pl-capstone-lab" className="card-surface p-4 hover:border-teal-500 transition flex items-start justify-between gap-3 bg-[#0a1628] text-white dark:bg-[#0f1f36]">
            <div>
              <span className="font-mono text-[10px] font-bold text-petrol-300">LAB-CAP-01 · CONTROL TOWER</span>
              <div className="text-sm font-bold mt-0.5">Enterprise 3PL Capstone</div>
              <p className="text-[11px] text-slate-300 mt-0.5">8 phòng ban liên kết P&amp;L, VGM &amp; Hải quan</p>
            </div>
            <ArrowRight className="h-4 w-4 text-petrol-300 shrink-0 mt-1" />
          </Link>
        </div>

        {/* 8D Competency Radar + Remediation + Trend */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 card-surface p-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">Ma trận Năng lực 8 Chiều</h2>
              <Link href="/analytics" className="text-xs font-semibold text-petrol-600 hover:underline">Chi tiết 8D →</Link>
            </div>
            <CompetencyRadarChart data={radarData} />
          </div>

          <div className="lg:col-span-7 card-surface p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Xu hướng Điểm Thi &amp; Thực hành</h2>
                <Link href="/exams" className="text-xs font-semibold text-petrol-600 hover:underline">Lịch sử thi →</Link>
              </div>
              <StudyTrendChart points={trendPoints} />
            </div>

            {weakDimensions.length > 0 && (
              <div className="mt-4 rounded-md border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/50 dark:bg-amber-950/25">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-200 mb-2">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Ưu tiên cải thiện năng lực (dưới 60%):</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {weakDimensions.map((w) => (
                    <Link
                      key={w.key}
                      href={w.href}
                      className="status-pill bg-white border-amber-300 text-amber-900 hover:bg-amber-100 dark:bg-[#0c1726] dark:text-amber-200"
                    >
                      {w.labelVi} ({comp8d[w.key]}%) →
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Career Roadmap + Recent Activity & Badges */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-petrol-600" />
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                  Lộ trình Trọng tâm: {selectedRoadmap?.titleVi || 'Chưa chọn'}
                </h2>
              </div>
              <Link href={selectedRoadmap ? `/roadmaps/${selectedRoadmap.slug}` : '/roadmaps'} className="text-xs font-semibold text-petrol-600 hover:underline">
                Mở sơ đồ L0–L6 →
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {(selectedRoadmap?.stages || []).slice(0, 4).map((st) => {
                const unlocked = user.xp >= st.unlockMinXp;
                return (
                  <Link
                    key={st.id}
                    href={`/roadmaps/${selectedRoadmap!.slug}`}
                    className={`rounded-md border p-3 transition ${
                      unlocked
                        ? 'border-petrol-200 bg-petrol-50/40 dark:border-petrol-800/60 dark:bg-petrol-950/20'
                        : 'border-[#dce2ea] bg-slate-50 dark:border-slate-800 dark:bg-[#112035]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1">
                      <span className={unlocked ? 'text-petrol-700 dark:text-petrol-300' : 'text-slate-500'}>{st.code}</span>
                      <span className={unlocked ? 'text-emerald-600' : 'text-slate-400'}>
                        {unlocked ? '✓ Sẵn sàng' : `${st.unlockMinXp} XP`}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-navy-900 dark:text-white">{st.titleVi}</div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Huy hiệu ({badges.length})</h2>
              </div>
              <Link href="/courses/review" className="text-xs font-semibold text-petrol-600 hover:underline">
                Ôn Flashcard →
              </Link>
            </div>
            {badges.length === 0 ? (
              <p className="text-xs text-slate-500">Hoàn thành bài học hoặc phòng Lab đầu tiên để mở khóa huy hiệu!</p>
            ) : (
              <div className="space-y-2">
                {badges.map((b) => (
                  <div key={b.id} className="panel-inset flex items-center gap-3 p-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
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

'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Trophy, FlaskConical, Briefcase, ClipboardCheck, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CompetencyRadarChart, ScoreBarChart, StudyTrendChart } from '@/components/charts/AnalyticsCharts';
import { useAuth } from '@/context/AuthContext';
import { LAB_BY_ID, CASE_BY_ID, EXAM_BY_ID, STATIC_LESSONS } from '@/lib/curriculum';
import { compute8DCompetency, COMPETENCY_8D_META } from '@/lib/simulation-engine';
import { formatDateVi } from '@/lib/utils';

export default function AnalyticsPage() {
  const router = useRouter();
  const {
    loading,
    user,
    navUser,
    lessonProgress,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
  } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <AppShell user={navUser} pageTitle="Phân tích Năng lực 8 Chiều & Portfolio">
        <div className="card-surface p-8 text-center text-sm text-slate-500">Đang tải dữ liệu phân tích...</div>
      </AppShell>
    );
  }

  const submittedExams = examAttempts.filter((a) => a.status !== 'IN_PROGRESS');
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

  const trend = submittedExams
    .slice(0, 8)
    .reverse()
    .map((e, idx) => ({ label: `#${idx + 1}`, score: e.scorePercent }));

  const passedLabs = Array.from(
    new Map(labSubmissions.filter((l) => l.passed).map((l) => [l.labId, l])).values()
  );

  return (
    <AppShell user={navUser} pageTitle="Phân tích Năng lực 8 Chiều & Portfolio">
      <div className="space-y-6">
        <div className="page-header-editorial flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-petrol-600">
              8-Dimension Competency Matrix &amp; Verified Practice Portfolio
            </span>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white mt-0.5">
              Báo cáo Phân tích Năng lực Logistics
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Tổng hợp điểm thực hành Lab, quyết định mô phỏng, Case Study và thi thử trên 8 trụ cột nghề nghiệp.
            </p>
          </div>
          <div className="panel-inset flex items-center gap-2.5 px-4 py-2.5 font-mono">
            <Trophy className="h-5 w-5 text-amber-500" />
            <div>
              <div className="text-lg font-extrabold kpi-tabular text-navy-900 dark:text-white">{user.xp} XP</div>
              <div className="text-[10px] text-slate-500">{passedLabs.length} Lab · {caseAttempts.length} Case · {simulationSessions.length} Sim</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 card-surface p-5">
            <h2 className="text-sm font-bold mb-3">Radar 8 Trụ cột Nghiệp vụ</h2>
            <CompetencyRadarChart data={radarData} />
          </div>
          <div className="lg:col-span-7 card-surface p-5 space-y-5">
            <div>
              <h2 className="text-sm font-bold mb-3">Chi tiết Điểm Năng lực (Ngưỡng đạt: 70%)</h2>
              <ScoreBarChart data={COMPETENCY_8D_META.map((m) => ({ label: m.labelVi, value: comp8d[m.key], target: 70 }))} />
            </div>
            <div>
              <h2 className="text-sm font-bold mb-2">Biểu đồ Tiến bộ Thi thử</h2>
              <StudyTrendChart points={trend.length > 0 ? trend : [{ label: 'Bắt đầu', score: 0 }]} />
            </div>
          </div>
        </div>

        {/* Actionable 8D Recommendations */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COMPETENCY_8D_META.map((m) => {
            const val = comp8d[m.key];
            return (
              <Link key={m.key} href={m.href} className="card-surface p-3.5 hover:border-petrol-500 transition flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-navy-900 dark:text-white">{m.labelVi}</span>
                  <span className={`font-mono text-xs font-bold tabular-nums ${val >= 70 ? 'text-emerald-600' : val >= 40 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {val}%
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{m.tipVi}</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-petrol-600">
                  Cải thiện ngay <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Portfolio */}
        <div className="card-surface p-5 space-y-4">
          <h2 className="text-base font-extrabold text-navy-900 dark:text-white">
            Portfolio Thực hành Cá nhân (Minh chứng Năng lực)
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-md border border-[#dce2ea] p-4 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-petrol-700 dark:text-petrol-300">
                <FlaskConical className="h-4 w-4" /> Phòng Lab đã đạt ({passedLabs.length})
              </div>
              {passedLabs.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có Lab đạt chuẩn.</p>
              ) : (
                passedLabs.map((l) => {
                  const lab = LAB_BY_ID.get(l.labId);
                  if (!lab) return null;
                  return (
                    <Link key={l.id} href={`/labs/${lab.slug}`} className="block panel-inset p-2.5 text-xs hover:border-petrol-400">
                      <div className="font-bold text-navy-900 dark:text-white">{lab.code} · {lab.titleVi}</div>
                      <div className="text-emerald-600 font-mono text-[11px] flex items-center gap-1 mt-0.5 tabular-nums">
                        <CheckCircle2 className="h-3 w-3" /> {l.score}/100 · {formatDateVi(l.submittedAt)}
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            <div className="rounded-md border border-[#dce2ea] p-4 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                <Briefcase className="h-4 w-4" /> Case Study đã giải ({caseAttempts.length})
              </div>
              {caseAttempts.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có Case Study nào.</p>
              ) : (
                caseAttempts.slice(0, 6).map((c) => {
                  const cs = CASE_BY_ID.get(c.caseStudyId);
                  if (!cs) return null;
                  return (
                    <Link key={c.id} href={`/cases/${cs.slug}`} className="block panel-inset p-2.5 text-xs">
                      <div className="font-bold text-navy-900 dark:text-white">{cs.titleVi}</div>
                      <div className="text-amber-700 font-mono text-[11px] mt-0.5 tabular-nums">
                        Rubric: {c.instructorScore ?? c.autoScore}/100
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            <div className="rounded-md border border-[#dce2ea] p-4 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                <ClipboardCheck className="h-4 w-4" /> Bài thi thử đã nộp ({submittedExams.length})
              </div>
              {submittedExams.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có lượt thi đã nộp.</p>
              ) : (
                submittedExams.slice(0, 6).map((e) => (
                  <Link key={e.id} href={`/exams/result?id=${encodeURIComponent(e.id)}`} className="block panel-inset p-2.5 text-xs">
                    <div className="font-bold text-navy-900 dark:text-white">
                      {(e.examId ? EXAM_BY_ID.get(e.examId)?.titleVi : null) || e.customTitle}
                    </div>
                    <div className={`font-mono text-[11px] mt-0.5 tabular-nums ${e.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {e.scorePercent}% ({e.passed ? 'ĐẠT' : 'CHƯA ĐẠT'})
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

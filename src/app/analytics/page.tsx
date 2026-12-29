import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckCircle2, Trophy, FlaskConical, Briefcase, ClipboardCheck } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { CompetencyRadarChart, ScoreBarChart, StudyTrendChart } from '@/components/charts/AnalyticsCharts';
import { formatDateVi, safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const [labSubs, caseAttempts, examAttempts] = await Promise.all([
    prisma.labSubmission.findMany({
      where: { userId: user.id },
      include: { lab: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.caseAttempt.findMany({
      where: { userId: user.id },
      include: { caseStudy: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.examAttempt.findMany({
      where: { userId: user.id, status: 'SUBMITTED' },
      include: { exam: true },
      orderBy: { submittedAt: 'desc' },
    }),
  ]);

  const domains = ['Incoterms', 'Ocean Freight', 'Air Freight', 'Customs', 'Warehouse', 'Supply Chain'];
  const agg: Record<string, number[]> = Object.fromEntries(domains.map((d) => [d, []]));

  for (const ls of labSubs) {
    const d = ls.lab.domain === 'Documentation' ? 'Incoterms' : ls.lab.domain === 'Freight Forwarding' ? 'Ocean Freight' : ls.lab.domain;
    if (agg[d]) agg[d].push(ls.score);
  }
  for (const ea of examAttempts) {
    const tb = safeJsonParse<Array<{ domain: string; pct: number }>>(ea.topicBreakdownJson, []);
    for (const t of tb) {
      if (agg[t.domain]) agg[t.domain].push(t.pct);
    }
  }

  const radarData = domains.map((d) => ({
    label: d.replace(' Freight', ''),
    score: agg[d].length > 0 ? Math.round(agg[d].reduce((s, v) => s + v, 0) / agg[d].length) : 0,
  }));

  const trend = examAttempts
    .slice(0, 8)
    .reverse()
    .map((e, idx) => ({ label: `#${idx + 1}`, score: e.scorePercent }));

  // Deduplicated passed lab portfolio
  const passedLabs = Array.from(
    new Map(labSubs.filter((l) => l.passed).map((l) => [l.labId, l])).values()
  );

  return (
    <AppShell user={user} pageTitle="Phân tích Năng lực & Portfolio Thực hành">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-[#0e3f52] p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="badge bg-teal-500/20 text-teal-300 border border-teal-400/30 mb-2">
              Competency Matrix &amp; Verified Practice Portfolio
            </span>
            <h1 className="text-2xl font-extrabold">Báo cáo Phân tích Năng lực Logistics</h1>
            <p className="text-xs text-slate-300 mt-1">
              Tổng hợp toàn bộ điểm thực hành Lab, tình huống Case Study và thi thử theo từng miền năng lực chuyên môn.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 font-mono">
            <Trophy className="h-5 w-5 text-amber-300" />
            <div>
              <div className="text-xl font-extrabold">{user.xp} XP</div>
              <div className="text-[10px] text-teal-200">{passedLabs.length} Lab · {caseAttempts.length} Case · {examAttempts.length} Thi</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 card-surface p-5">
            <h2 className="text-sm font-bold mb-3">Radar 6 Trụ cột Nghiệp vụ</h2>
            <CompetencyRadarChart data={radarData} />
          </div>
          <div className="lg:col-span-7 card-surface p-5 space-y-5">
            <div>
              <h2 className="text-sm font-bold mb-3">Chi tiết Điểm Năng lực theo Chủ đề</h2>
              <ScoreBarChart data={radarData.map((r) => ({ label: r.label, value: r.score, target: 70 }))} />
            </div>
            <div>
              <h2 className="text-sm font-bold mb-2">Biểu đồ Tiến bộ Thi thử</h2>
              <StudyTrendChart points={trend.length > 0 ? trend : [{ label: 'Bắt đầu', score: 0 }]} />
            </div>
          </div>
        </div>

        {/* Portfolio of Completed Practical Artifacts */}
        <div className="card-surface p-5 space-y-4">
          <h2 className="text-base font-extrabold text-navy-900 dark:text-white">
            Portfolio Thực hành Cá nhân (Minh chứng Năng lực)
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-[#233951] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-300">
                <FlaskConical className="h-4 w-4" /> Phòng Lab đã đạt ({passedLabs.length})
              </div>
              {passedLabs.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có Lab đạt chuẩn.</p>
              ) : (
                passedLabs.map((l) => (
                  <Link key={l.id} href={`/labs/${l.lab.slug}`} className="block rounded-lg bg-slate-50 p-2.5 text-xs hover:bg-teal-50 dark:bg-[#11233c]">
                    <div className="font-bold text-navy-900 dark:text-white">{l.lab.code} · {l.lab.titleVi}</div>
                    <div className="text-emerald-600 font-mono text-[11px] flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="h-3 w-3" /> {l.score}/100 · {formatDateVi(l.submittedAt)}
                    </div>
                  </Link>
                ))
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-[#233951] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-signal-700 dark:text-signal-300">
                <Briefcase className="h-4 w-4" /> Case Study đã giải ({caseAttempts.length})
              </div>
              {caseAttempts.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có Case Study nào.</p>
              ) : (
                caseAttempts.slice(0, 6).map((c) => (
                  <Link key={c.id} href={`/cases/${c.caseStudy.slug}`} className="block rounded-lg bg-slate-50 p-2.5 text-xs hover:bg-signal-50 dark:bg-[#11233c]">
                    <div className="font-bold text-navy-900 dark:text-white">{c.caseStudy.titleVi}</div>
                    <div className="text-signal-600 font-mono text-[11px] mt-0.5">
                      Điểm Rubric: {c.instructorScore ?? c.autoScore}/100
                    </div>
                  </Link>
                ))
              )}
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-[#233951] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                <ClipboardCheck className="h-4 w-4" /> Bài thi thử đã nộp ({examAttempts.length})
              </div>
              {examAttempts.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có lượt thi đã nộp.</p>
              ) : (
                examAttempts.slice(0, 6).map((e) => (
                  <Link key={e.id} href={`/exams/attempts/${e.id}`} className="block rounded-lg bg-slate-50 p-2.5 text-xs hover:bg-blue-50 dark:bg-[#11233c]">
                    <div className="font-bold text-navy-900 dark:text-white">{e.exam?.titleVi || e.customTitle}</div>
                    <div className={`font-mono text-[11px] mt-0.5 ${e.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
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

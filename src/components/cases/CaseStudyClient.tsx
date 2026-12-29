'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Send,
  Scale,
  Clock,
  TrendingUp,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { CaseDecisionNode, CaseGradeResult, CaseRubricWeight } from '@/lib/case-grader';
import { ProcessMapCanvas } from '@/components/simulation/ProcessMapCanvas';
import { useAuth } from '@/context/AuthContext';
import {
  submitCaseAttempt,
  saveSimulationSession,
  readLocalSimulationSession,
} from '@/lib/client-store';
import { getScenarioBySlug } from '@/lib/simulation-scenarios';
import {
  createInitialSimulationState,
  hydrateSimulationState,
  resolveIncidentDecision,
  serializeSimulationState,
} from '@/lib/simulation-engine';
import type { SimulationState } from '@/lib/simulation-types';
import { CASE_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse, cn } from '@/lib/utils';

interface CaseClientProps {
  caseStudy: {
    id: string;
    slug: string;
    code: string;
    domain: string;
    level: string;
    titleVi: string;
    titleEn: string;
    contextVi: string;
    learnerRoleVi: string;
    objectives: string[];
    inputData: Record<string, unknown>;
    problemTriggerVi: string;
    decisionNodes: CaseDecisionNode[];
    rubricWeights: CaseRubricWeight[];
    relatedLessonSlug: string | null;
    relatedLabSlug: string | null;
    xpReward: number;
  };
  loggedIn: boolean;
}

export function CaseStudyClient({ caseStudy, loggedIn }: CaseClientProps) {
  const router = useRouter();
  const {
    user,
    caseAttempts,
    simulationSessions,
    addCaseAttemptLocal,
    upsertSimulationSessionLocal,
  } = useAuth();

  const scenario = useMemo(() => getScenarioBySlug(caseStudy.slug), [caseStudy.slug]);
  const [simState, setSimState] = useState<SimulationState | null>(() =>
    scenario ? createInitialSimulationState(scenario) : null
  );

  useEffect(() => {
    if (!scenario) return;
    const saved =
      simulationSessions.find((s) => s.scenarioId === scenario.id) ||
      readLocalSimulationSession(scenario.id);
    if (saved) setSimState(hydrateSimulationState(scenario, saved));
  }, [scenario, simulationSessions]);

  const persistSim = (next: SimulationState) => {
    setSimState(next);
    if (!scenario) return;
    const ser = serializeSimulationState(user?.id || 'guest', scenario, next);
    upsertSimulationSessionLocal(ser);
    saveSimulationSession(user?.id || null, ser).catch(() => {});
  };

  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [writtenAnalysis, setWrittenAnalysis] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CaseGradeResult | null>(null);
  const [optimalSolution, setOptimalSolution] = useState('');
  const [takeaways, setTakeaways] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Mirror primary branching decision onto the live React Flow map & KPI Strip!
  const handleSelectOption = (nodeId: string, optionId: string, optionLabel: string) => {
    setSelectedChoices((p) => ({ ...p, [nodeId]: optionId }));
    if (scenario && simState && scenario.incidents[0]) {
      const inc = scenario.incidents[0];
      const matched =
        inc.options.find((o) =>
          optionLabel.toLowerCase().includes('feeder')
            ? o.branchTag === 'FEEDER_OPT'
            : optionLabel.toLowerCase().includes('chờ')
              ? o.branchTag === 'WAIT_DIRECT' || o.branchTag === 'BAD'
              : optionLabel.toLowerCase().includes('tự ý')
                ? o.branchTag === 'SWITCH_CARRIER'
                : o.quality === 'OPTIMAL'
        ) || inc.options[0];
      if (matched) {
        const res = resolveIncidentDecision(scenario, simState, inc.id, matched.id);
        persistSim(res.state);
      }
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await submitCaseAttempt(
        user.id,
        caseStudy.slug,
        { selectedChoices, writtenAnalysis },
        caseAttempts
      );
      addCaseAttemptLocal(res.attempt, res.xpAwarded);
      setResult(res.grade);
      const staticCase = CASE_BY_SLUG.get(caseStudy.slug);
      setOptimalSolution(staticCase?.optimalSolutionVi || '');
      setTakeaways(staticCase ? safeJsonParse<string[]>(staticCase.takeawaysJson, []) : []);
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Chấm điểm thất bại.');
    } finally {
      setSubmitting(false);
    }
  }

  const m = simState?.metrics;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/cases" className="inline-flex items-center gap-1.5 text-xs font-semibold text-petrol-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại thư viện Case Study
        </Link>
        <span className="font-mono text-[11px] text-slate-500">
          Branching Incident Simulator · {caseStudy.code}
        </span>
      </div>

      {/* Editorial Incident Command Header */}
      <div className="page-header-editorial space-y-3 border-l-amber-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0a1628] text-amber-300">{caseStudy.code}</span>
          <span className="status-pill bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-200">{caseStudy.level}</span>
          <span className="status-pill bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300">{caseStudy.domain}</span>
          <span className="text-xs text-slate-500">Vai trò: <strong className="text-navy-900 dark:text-white">{caseStudy.learnerRoleVi}</strong></span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white">{caseStudy.titleVi}</h1>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-4xl">{caseStudy.contextVi}</p>

        <div className="rounded-md border border-rose-300 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-900 dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <div><strong>Sự cố kích hoạt (Incident):</strong> {caseStudy.problemTriggerVi}</div>
        </div>
      </div>

      {/* Live Reactive Consequence KPI Strip */}
      {m && scenario && (
        <div className="card-surface px-4 py-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400 flex items-center gap-1">
              <Clock className="h-3 w-3" /> ETD / ETA Δ
            </div>
            <div className="font-mono font-bold tabular-nums text-navy-900 dark:text-white mt-0.5">
              ETD {m.etdDeltaDays >= 0 ? `+${m.etdDeltaDays}d` : `${m.etdDeltaDays}d`} · ETA {m.etaDeltaDays >= 0 ? `+${m.etaDeltaDays}d` : `${m.etaDeltaDays}d`}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Chi phí mô phỏng
            </div>
            <div className="font-mono font-bold tabular-nums text-navy-900 dark:text-white mt-0.5">
              ${m.totalCostUsd.toLocaleString()}
              {m.costDeltaUsd !== 0 && (
                <span className={cn('ml-1 text-[10px]', m.costDeltaUsd > 0 ? 'text-amber-600' : 'text-emerald-600')}>
                  ({m.costDeltaUsd > 0 ? '+' : ''}${m.costDeltaUsd})
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400">Chuyển tải</div>
            <div className="font-semibold text-navy-900 dark:text-white mt-0.5 truncate">{m.transshipment}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Tuân thủ L/C
            </div>
            <div className={cn('font-mono font-bold mt-0.5', m.lcCompliance === 'PASS' ? 'text-emerald-600' : m.lcCompliance === 'AT_RISK' ? 'text-amber-600' : 'text-rose-600')}>
              {m.lcCompliance}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400 flex items-center gap-1">
              <Users className="h-3 w-3" /> Hài lòng KH
            </div>
            <div className={cn('font-mono font-bold tabular-nums mt-0.5', m.customerSatisfaction >= 80 ? 'text-emerald-600' : m.customerSatisfaction >= 55 ? 'text-amber-600' : 'text-rose-600')}>
              {m.customerSatisfaction}/100
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-400">Mức rủi ro</div>
            <div className={cn('font-mono font-bold mt-0.5', m.riskLevel === 'LOW' ? 'text-emerald-600' : m.riskLevel === 'MEDIUM' ? 'text-amber-600' : 'text-rose-600')}>
              {m.riskLevel}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Branching Swimlane Map */}
      {scenario && simState && (
        <ProcessMapCanvas
          scenario={scenario}
          state={simState}
          onStateChange={persistSim}
          returnPath={`/cases/${caseStudy.slug}`}
          heightClass="h-[380px]"
        />
      )}

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Chronological Timeline (if present) */}
          {scenario?.initialTimeline && scenario.initialTimeline.length > 0 && (
            <div className="card-surface p-5 space-y-3">
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">Dòng thời gian Sự kiện (Event Timeline)</h2>
              <div className="space-y-2.5 border-l-2 border-slate-200 pl-4 dark:border-slate-700">
                {scenario.initialTimeline.map((t) => (
                  <div key={t.timeLabel + t.titleVi} className="relative text-xs">
                    <span
                      className={cn(
                        'absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#0c1726]',
                        t.status === 'CRITICAL' ? 'bg-rose-600' : t.status === 'SUCCESS' ? 'bg-emerald-500' : 'bg-petrol-500'
                      )}
                    />
                    <div className="font-mono text-[10px] text-slate-500">{t.timeLabel} · {t.actor}</div>
                    <div className="font-bold text-navy-900 dark:text-white">{t.titleVi}</div>
                    <div className="text-slate-600 dark:text-slate-300">{t.detailVi}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Input Data */}
          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">Dữ liệu &amp; Bằng chứng Đầu vào</h2>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
              {Object.entries(caseStudy.inputData).map(([k, v]) => (
                <div key={k} className="panel-inset p-3">
                  <div className="font-mono text-[10px] uppercase text-slate-500">{k}</div>
                  <div className="font-medium text-navy-900 dark:text-white mt-0.5">{String(v)}</div>
                </div>
              ))}
            </div>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 pt-1">
              {caseStudy.objectives.map((o) => <li key={o}>✓ {o}</li>)}
            </ul>
          </div>

          {/* Decision Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {caseStudy.decisionNodes.map((node) => (
              <div key={node.id} className="card-surface p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">{node.questionVi}</h3>
                <div className="space-y-2">
                  {node.options.map((opt) => {
                    const checked = selectedChoices[node.id] === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={cn(
                          'flex items-start gap-3 rounded-md border p-3.5 cursor-pointer text-xs transition',
                          checked
                            ? 'border-petrol-600 bg-petrol-50/60 dark:bg-petrol-950/35'
                            : 'border-[#dce2ea] hover:border-petrol-400 dark:border-slate-700'
                        )}
                      >
                        <input
                          type="radio"
                          name={node.id}
                          checked={checked}
                          onChange={() => handleSelectOption(node.id, opt.id, opt.labelVi)}
                          className="mt-0.5 accent-petrol-600"
                        />
                        <span className="text-navy-900 dark:text-slate-100 leading-relaxed">{opt.labelVi}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="card-surface p-5 space-y-2.5">
              <label className="text-sm font-bold text-navy-900 dark:text-white block">
                Phân tích &amp; Kế hoạch Hành động của bạn (Chấm theo Rubric tự động)
              </label>
              <textarea
                rows={5}
                value={writtenAnalysis}
                onChange={(e) => setWrittenAnalysis(e.target.value)}
                placeholder="Trình bày lập luận chi phí – rủi ro – tuân thủ và email phản hồi khách hàng/đối tác..."
                className="input-field"
              />
              {errorMsg && <div className="text-xs text-rose-600">{errorMsg}</div>}
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Đang chấm điểm Rubric...' : 'Nộp Phương án & Chấm điểm'}
              </button>
            </div>
          </form>

          {/* Post-Mortem Evaluation */}
          {result && (
            <div className="space-y-4">
              <div className="card-surface p-5 border-l-[3px] border-l-emerald-500 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-navy-900 dark:text-white">Kết quả Đánh giá Đa tiêu chí</h2>
                  <span className="font-mono text-2xl font-extrabold text-petrol-600 tabular-nums">{result.autoScore} / 100</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200">{result.summaryVi}</p>

                <div className="space-y-2 pt-2">
                  {result.criteriaBreakdown.map((c) => (
                    <div key={c.criterionKey} className="panel-inset p-3">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{c.labelVi} ({c.weightPct}%)</span>
                        <span className="font-mono tabular-nums text-petrol-700 dark:text-petrol-300">{c.score}/100 (+{c.weightedContribution}đ)</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-1">
                        <div className="h-full bg-petrol-600" style={{ width: `${c.score}%` }} />
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">{c.feedbackVi}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">Phân tích Hệ quả từng Quyết định</h3>
                {result.nodeReviews.map((nr) => (
                  <div key={nr.nodeId} className={cn('rounded-md border p-3.5 text-xs space-y-1.5', nr.isOptimal ? 'border-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/25' : 'border-rose-300 bg-rose-50/40 dark:bg-rose-950/25')}>
                    <div className="font-bold flex items-center gap-1.5">
                      {nr.isOptimal ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-rose-600" />}
                      {nr.questionVi}
                    </div>
                    <p><strong>Bạn chọn:</strong> {nr.chosenLabelVi}</p>
                    <p><strong>Hệ quả:</strong> {nr.chosenConsequenceVi}</p>
                    {!nr.isOptimal && (
                      <p className="text-emerald-800 dark:text-emerald-300 pt-1"><strong>Phương án tối ưu:</strong> {nr.optimalOptionLabelVi} — {nr.optimalConsequenceVi}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-800 p-5 bg-[#0a1628] text-white space-y-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-petrol-300">Phương án Chuẩn Chuyên gia &amp; Bài học</div>
                <p className="text-xs leading-relaxed text-slate-200">{optimalSolution}</p>
                <div className="pt-2 border-t border-white/15">
                  <ul className="space-y-1 text-xs text-slate-200">
                    {takeaways.map((t) => <li key={t}>▸ {t}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Public Weighted Rubric */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <div className="card-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
              <Scale className="h-4 w-4 text-petrol-600" /> Tiêu chí &amp; Trọng số (Công khai)
            </div>
            <div className="space-y-2">
              {caseStudy.rubricWeights.map((w) => (
                <div key={w.criterionKey} className="panel-inset p-2.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-navy-900 dark:text-white">{w.labelVi}</span>
                    <span className="font-mono tabular-nums text-petrol-600">{w.weightPct}%</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{w.descriptionVi}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-4 flex flex-col gap-2">
            {caseStudy.relatedLessonSlug && (
              <Link
                href={`/lessons/${caseStudy.relatedLessonSlug}?returnTo=${encodeURIComponent(`/cases/${caseStudy.slug}`)}`}
                className="btn-secondary text-xs w-full"
              >
                Ôn bài học liên quan →
              </Link>
            )}
            {caseStudy.relatedLabSlug && (
              <Link href={`/labs/${caseStudy.relatedLabSlug}`} className="btn-navy text-xs w-full">
                Thực hành Lab liên quan →
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

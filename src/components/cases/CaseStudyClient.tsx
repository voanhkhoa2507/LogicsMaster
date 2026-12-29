'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertTriangle, CheckCircle2, XCircle, Send, Scale } from 'lucide-react';
import type { CaseDecisionNode, CaseGradeResult, CaseRubricWeight } from '@/lib/case-grader';
import { useAuth } from '@/context/AuthContext';
import { submitCaseAttempt } from '@/lib/client-store';
import { CASE_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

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
  const { user, caseAttempts, addCaseAttemptLocal } = useAuth();
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [writtenAnalysis, setWrittenAnalysis] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CaseGradeResult | null>(null);
  const [optimalSolution, setOptimalSolution] = useState('');
  const [takeaways, setTakeaways] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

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

  return (
    <div className="space-y-6">
      <Link href="/cases" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Quay lại thư viện Case Study
      </Link>

      {/* Hero */}
      <div className="card-surface p-6 space-y-3 border-l-4 border-l-signal-500">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">{caseStudy.code}</span>
          <span className="badge bg-signal-50 text-signal-700 border border-signal-200">{caseStudy.level}</span>
          <span className="badge bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300">{caseStudy.domain}</span>
          <span className="text-xs text-slate-500">Vai trò: <strong>{caseStudy.learnerRoleVi}</strong></span>
        </div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{caseStudy.titleVi}</h1>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{caseStudy.contextVi}</p>

        <div className="rounded-lg border border-rose-300 bg-rose-50/70 p-3.5 text-xs text-rose-900 dark:bg-rose-900/20 dark:border-rose-700/50 dark:text-rose-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div><strong>Vấn đề phát sinh:</strong> {caseStudy.problemTriggerVi}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Input Data */}
          <div className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">Dữ liệu Đầu vào &amp; Mục tiêu</h2>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
              {Object.entries(caseStudy.inputData).map(([k, v]) => (
                <div key={k} className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                  <div className="font-mono text-[10px] uppercase text-slate-500">{k}</div>
                  <div className="font-medium text-navy-900 dark:text-white mt-0.5">{String(v)}</div>
                </div>
              ))}
            </div>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200 pt-2">
              {caseStudy.objectives.map((o) => (
                <li key={o}>✓ {o}</li>
              ))}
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
                        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer text-xs transition ${
                          checked
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-900/20'
                            : 'border-slate-200 hover:border-teal-400 dark:border-[#233951]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={node.id}
                          checked={checked}
                          onChange={() => setSelectedChoices((p) => ({ ...p, [node.id]: opt.id }))}
                          className="mt-0.5 accent-teal-600"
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

          {/* Post-Submission Detailed Evaluation */}
          {result && (
            <div className="space-y-4">
              <div className="card-surface p-5 border-l-4 border-l-emerald-500 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-navy-900 dark:text-white">Kết quả Đánh giá Đa tiêu chí</h2>
                  <span className="font-mono text-2xl font-extrabold text-teal-600">{result.autoScore} / 100</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200">{result.summaryVi}</p>

                <div className="space-y-2 pt-2">
                  {result.criteriaBreakdown.map((c) => (
                    <div key={c.criterionKey} className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{c.labelVi} ({c.weightPct}%)</span>
                        <span className="font-mono text-teal-700 dark:text-teal-300">{c.score}/100 (+{c.weightedContribution}đ)</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-navy-800 overflow-hidden mb-1">
                        <div className="h-full bg-teal-600" style={{ width: `${c.score}%` }} />
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">{c.feedbackVi}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface p-5 space-y-3">
                <h3 className="text-sm font-bold text-navy-900 dark:text-white">Phân tích Hệ quả từng Quyết định</h3>
                {result.nodeReviews.map((nr) => (
                  <div key={nr.nodeId} className={`rounded-lg border p-3.5 text-xs space-y-1.5 ${nr.isOptimal ? 'border-emerald-300 bg-emerald-50/40 dark:bg-emerald-900/15' : 'border-rose-300 bg-rose-50/40 dark:bg-rose-900/15'}`}>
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

              <div className="card-surface p-5 bg-navy-900 text-white space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-teal-300">Phương án Chuẩn Chuyên gia</div>
                <p className="text-xs leading-relaxed text-slate-200">{optimalSolution}</p>
                <div className="pt-2 border-t border-white/15">
                  <div className="text-xs font-bold text-amber-300 mb-1">Bài học Kinh nghiệm:</div>
                  <ul className="space-y-1 text-xs text-slate-200">
                    {takeaways.map((t) => (
                      <li key={t}>▸ {t}</li>
                    ))}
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
              <Scale className="h-4 w-4 text-teal-600" /> Tiêu chí &amp; Trọng số Chấm điểm (Công khai)
            </div>
            <div className="space-y-2.5">
              {caseStudy.rubricWeights.map((w) => (
                <div key={w.criterionKey} className="rounded-lg bg-slate-50 p-2.5 dark:bg-[#11233c]">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-navy-900 dark:text-white">{w.labelVi}</span>
                    <span className="font-mono text-teal-600">{w.weightPct}%</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{w.descriptionVi}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-4 flex flex-col gap-2">
            {caseStudy.relatedLessonSlug && (
              <Link href={`/lessons/${caseStudy.relatedLessonSlug}`} className="btn-secondary text-xs w-full">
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

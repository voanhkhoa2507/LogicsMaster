'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Lightbulb,
  RotateCcw,
  Eye,
  ShieldAlert,
  Send,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';
import type { LabFieldRule, LabGradeOutput } from '@/lib/lab-grader';
import { EOQCostChart } from '@/components/charts/AnalyticsCharts';
import { useAuth } from '@/context/AuthContext';
import { submitLabAttempt } from '@/lib/client-store';
import { LAB_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

interface LabWorkspaceProps {
  lab: {
    id: string;
    slug: string;
    code: string;
    labType: string;
    domain: string;
    difficulty: string;
    titleVi: string;
    titleEn: string;
    summaryVi: string;
    objectives: string[];
    prerequisitesVi: string;
    inputData: Record<string, unknown>;
    fields: LabFieldRule[];
    hints: string[];
    simulationNoticeVi: string | null;
    passScore: number;
    xpReward: number;
    relatedLessonSlug: string | null;
  };
  loggedIn: boolean;
  initialAttempts: number;
  initialBestScore: number | null;
}

const OPTION_CHOICES: Record<string, string[]> = {
  bl_freight_term: ['Freight Prepaid', 'Freight Collect'],
  co_form: ['Form D', 'Form E', 'EUR.1', 'Form AK', 'Form CPTPP'],
  container_type: ["20'GP", "40'GP", "40'HC", "40'RF"],
  selected_vessel: [
    'CMA CGM (ETD 15/06 - ETA 04/07)',
    'EVERGREEN (ETD 11/06 - ETA 01/07)',
    'MSC (ETD 20/06 - ETA 14/07)',
  ],
  vgm_mandatory: ['SOLAS VGM', 'ISPS Code', 'UCP 600', 'CMR'],
  bl_release_type: ['Original B/L (3/3)', 'Telex Release / Sea Waybill', 'Switch B/L'],
  dest_doc: ['Arrival Notice (A/N)', 'Shipping Instruction', 'Packing List'],
  dem_meaning: ['Demurrage (DEM)', 'Detention (DET)', 'Storage'],
  dg_class: ['Class 3 (Flammable Liquids)', 'Class 8 (Corrosives)', 'Class 9 (Miscellaneous DG)'],
  awb_type: ['MAWB (Master Air Waybill)', 'HAWB (House Air Waybill)', 'FIATA FWR'],
  yellow_lane: [
    'Miễn kiểm tra hồ sơ và thực tế hàng hóa',
    'Kiểm tra chi tiết hồ sơ chứng từ điện tử/giấy',
    'Kiểm tra hồ sơ và kiểm hóa thực tế hàng hóa',
  ],
  customs_agency: [
    'Tổng cục Hải quan (Bộ Công Thương)',
    'Cục Hải quan (Bộ Tài chính)',
    'Cục Hàng hải Việt Nam',
  ],
  bin_a01: ['A-01-01', 'COLD-02-01', 'C-09-03'],
  bin_c09: ['A-01-01', 'COLD-02-01', 'C-09-03'],
  fefo_first_lot: [
    'LOT-2409 (HSD: 2027-02-15)',
    'LOT-2411 (HSD: 2027-01-05)',
    'LOT-2412 (HSD: 2027-06-30)',
  ],
  assign_do101: ['Truck 1.5T', 'Truck 5T', 'Truck 8T'],
  assign_do102: ['Truck 1.5T', 'Truck 5T', 'Truck 8T'],
  assign_do103: ['Truck 1.5T', 'Truck 5T', 'Truck 8T'],
  stage3_ins_clause: ['ICC (A)', 'ICC (B)', 'ICC (C)'],
  stage4_co_form: ['Form D', 'Form E', 'EUR.1'],
};

export function LabWorkspaceClient({
  lab,
  loggedIn,
  initialAttempts,
  initialBestScore,
}: LabWorkspaceProps) {
  const router = useRouter();
  const { user, labSubmissions, addLabSubmissionLocal } = useAuth();
  const sections = Array.from(new Set(lab.fields.map((f) => f.section || 'General')));
  const [activeSection, setActiveSection] = useState(sections[0] || 'General');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState(0);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [checking, setChecking] = useState(false);
  const [grade, setGrade] = useState<LabGradeOutput | null>(null);
  const [modelSolution, setModelSolution] = useState<Record<string, unknown> | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [xpMsg, setXpMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const emailData = lab.inputData.scenarioEmail as { from: string; subject: string; body: string } | undefined;
  const summaryTable = lab.inputData.summaryTable as Array<{ label: string; value: string }> | undefined;
  const asnTable = lab.inputData.asnTable as Array<{ sku: string; name: string; asnQty: number; actualQty: number; damaged: number; tempZone: string }> | undefined;
  const bins = lab.inputData.bins as Array<{ code: string; zone: string; temp: string }> | undefined;
  const fefoLots = lab.inputData.fefoLots as Array<{ lot: string; expiry: string; qty: number }> | undefined;
  const tmsOrders = lab.inputData.orders as Array<{ id: string; route: string; weightKg: number; cbm: number; sla: string }> | undefined;
  const tmsFleet = lab.inputData.fleet as Array<{ truck: string; maxKg: number; maxCbm: number; costPerKm: number }> | undefined;

  async function handleCheck() {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setChecking(true);
    setErrorMsg('');
    setXpMsg('');
    try {
      const res = await submitLabAttempt(
        user.id,
        lab.slug,
        { answers, hintsUsed: hintsShown },
        labSubmissions
      );
      addLabSubmissionLocal(res.submission, res.xpAwarded, res.newBadge);
      setGrade(res.grade);
      const staticLab = LAB_BY_SLUG.get(lab.slug);
      setModelSolution(
        staticLab ? safeJsonParse<Record<string, unknown>>(staticLab.modelSolutionJson, {}) : {}
      );
      setAttempts(res.submission.attemptNumber);
      if (res.xpAwarded > 0) {
        setXpMsg(`+${res.xpAwarded} XP đã được cộng vào tài khoản!`);
      }
    } catch (e: unknown) {
      setErrorMsg((e as Error)?.message || 'Chấm điểm thất bại.');
    } finally {
      setChecking(false);
    }
  }

  function handleReset() {
    setAnswers({});
    setGrade(null);
    setShowSolution(false);
    setXpMsg('');
    setErrorMsg('');
  }

  const fieldResultMap = new Map(grade?.fieldResults.map((r) => [r.key, r]) || []);

  return (
    <div className="space-y-3">
      {/* Top Compact Lab Bar */}
      <div className="card-surface px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/labs" className="text-slate-500 hover:text-teal-600 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300 shrink-0">
            {lab.code}
          </span>
          <h1 className="text-sm sm:text-base font-bold text-navy-900 dark:text-white truncate">
            {lab.titleVi}
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono text-slate-500">
            Lượt nộp: {attempts} · Gợi ý: {hintsShown}/{lab.hints.length}
          </span>
          {initialBestScore !== null && !grade && (
            <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
              Cao nhất: {initialBestScore}%
            </span>
          )}
          {grade && (
            <span className={`badge font-mono ${grade.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
              {grade.score}/100 {grade.passed ? 'PASS' : 'CHƯA ĐẠT'}
            </span>
          )}
        </div>
      </div>

      {/* Prominent Simulation Notice (Mandatory on Customs Lab!) */}
      {lab.simulationNoticeVi && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-400 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 dark:bg-amber-900/25 dark:border-amber-600 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{lab.simulationNoticeVi}</span>
        </div>
      )}

      {/* Segmented Objective Progress Bar (OneNetLab-inspired diagnostic bar!) */}
      <div className="card-surface p-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-slate-500 mr-1">MỤC TIÊU:</span>
        <div className="flex-1 flex gap-1 min-w-[200px]">
          {lab.fields.map((f) => {
            const res = fieldResultMap.get(f.key);
            const color = !res
              ? answers[f.key]
                ? 'bg-sky-400'
                : 'bg-slate-200 dark:bg-navy-700'
              : res.status === 'correct'
                ? 'bg-emerald-500'
                : 'bg-rose-500';
            return (
              <button
                key={f.key}
                title={`${f.labelVi}: ${res ? res.status.toUpperCase() : answers[f.key] ? 'Đã điền' : 'Trống'}`}
                onClick={() => setActiveSection(f.section || 'General')}
                className={`h-2.5 flex-1 rounded-full transition-all ${color}`}
              />
            );
          })}
        </div>
        <span className="font-mono text-xs font-bold text-navy-900 dark:text-white">
          {grade ? `${grade.correctCount}/${lab.fields.length}` : `${Object.values(answers).filter(Boolean).length}/${lab.fields.length}`}
        </span>
      </div>

      {/* 3-Pane Operational Layout */}
      <div className="grid xl:grid-cols-12 gap-4 items-start">
        {/* LEFT PANE: Scenario Brief & Structured Input Data */}
        <div className="xl:col-span-4 space-y-4">
          <div className="card-surface p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              1. Đề bài &amp; Hồ sơ Đầu vào
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{lab.summaryVi}</p>

            {emailData && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5 dark:border-[#233951] dark:bg-[#081529]">
                <div className="font-mono text-[10px] text-slate-500">FROM: {emailData.from}</div>
                <div className="font-bold text-navy-900 dark:text-white">{emailData.subject}</div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{emailData.body}</p>
              </div>
            )}

            {summaryTable && (
              <div className="rounded-lg border border-slate-200 overflow-hidden dark:border-[#233951]">
                <table className="w-full text-[11px]">
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                    {summaryTable.map((row) => (
                      <tr key={row.label}>
                        <td className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600 dark:bg-[#11233c] dark:text-slate-300 w-2/5">{row.label}</td>
                        <td className="px-2.5 py-1.5 font-mono text-navy-900 dark:text-white">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Specialized WMS Tables */}
            {asnTable && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-navy-800 dark:text-slate-200">Biên bản Nhận hàng vs ASN:</div>
                <div className="overflow-x-auto rounded border border-slate-200 dark:border-[#233951]">
                  <table className="w-full text-[10px]">
                    <thead className="bg-slate-100 dark:bg-[#11233c]">
                      <tr><th className="p-1.5 text-left">SKU</th><th className="p-1.5">ASN</th><th className="p-1.5">Thực</th><th className="p-1.5">Hỏng</th></tr>
                    </thead>
                    <tbody>
                      {asnTable.map((r) => (
                        <tr key={r.sku} className="border-t border-slate-100 dark:border-[#1e314b]">
                          <td className="p-1.5 font-mono font-bold">{r.sku}<div className="font-sans font-normal text-slate-500">{r.tempZone}</div></td>
                          <td className="p-1.5 text-center">{r.asnQty}</td>
                          <td className="p-1.5 text-center font-bold">{r.actualQty}</td>
                          <td className="p-1.5 text-center text-rose-600 font-bold">{r.damaged}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {fefoLots && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] dark:bg-amber-900/20 dark:border-amber-700/40">
                <div className="font-bold text-amber-900 dark:text-amber-200 mb-1">Tồn kho các Lot SKU-C09:</div>
                {fefoLots.map((l) => (
                  <div key={l.lot} className="flex justify-between font-mono">
                    <span>{l.lot} ({l.qty} thùng)</span>
                    <span className="font-bold">HSD: {l.expiry}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Specialized TMS Tables */}
            {tmsOrders && (
              <div className="space-y-1.5 text-[11px]">
                <div className="font-bold">Danh sách Đơn giao (DO):</div>
                {tmsOrders.map((o) => (
                  <div key={o.id} className="rounded border border-slate-200 p-2 dark:border-[#233951] flex justify-between">
                    <div><strong>{o.id}</strong> · {o.route}</div>
                    <span className="font-mono">{o.weightKg}kg / {o.cbm}m³</span>
                  </div>
                ))}
              </div>
            )}
            {tmsFleet && (
              <div className="space-y-1.5 text-[11px]">
                <div className="font-bold">Đội xe hiện có:</div>
                {tmsFleet.map((fl) => (
                  <div key={fl.truck} className="rounded bg-slate-50 p-2 dark:bg-[#11233c] flex justify-between">
                    <span className="font-semibold">{fl.truck}</span>
                    <span className="font-mono">Max {fl.maxKg}kg / {fl.maxCbm}m³</span>
                  </div>
                ))}
              </div>
            )}

            {/* Progressive Hints */}
            <div className="border-t border-slate-100 pt-3 dark:border-[#1e314b] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <Lightbulb className="h-3.5 w-3.5" /> Gợi ý từng bước
                </span>
                {hintsShown < lab.hints.length && (
                  <button
                    onClick={() => setHintsShown((h) => h + 1)}
                    className="text-xs font-semibold text-teal-600 hover:underline"
                  >
                    + Xem gợi ý {hintsShown + 1}
                  </button>
                )}
              </div>
              {lab.hints.slice(0, hintsShown).map((h, i) => (
                <div key={i} className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200">
                  {h}
                </div>
              ))}
            </div>

            {lab.relatedLessonSlug && (
              <Link href={`/lessons/${lab.relatedLessonSlug}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
                <BookOpen className="h-3.5 w-3.5" /> Xem lại lý thuyết liên quan →
              </Link>
            )}
          </div>
        </div>

        {/* CENTER/RIGHT PANE: Interactive Operational Workspace */}
        <div className="xl:col-span-8 space-y-4">
          {/* Optional Visual Map for WMS / SCM */}
          {lab.labType === 'WAREHOUSE_WMS' && bins && (
            <div className="card-surface p-4">
              <div className="text-xs font-bold text-navy-900 dark:text-white mb-2.5">Sơ đồ Mặt bằng Kho (Visual Warehouse Bin Map)</div>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {bins.map((b) => {
                  const isCold = b.temp === 'COLD';
                  const occupiedBy = Object.entries(answers).filter(([, v]) => v === b.code).map(([k]) => k.replace('bin_', '').toUpperCase());
                  return (
                    <div
                      key={b.code}
                      className={`rounded-xl border-2 p-3 text-xs ${
                        isCold
                          ? 'border-sky-400 bg-sky-50/70 dark:bg-sky-900/20'
                          : 'border-teal-400 bg-teal-50/40 dark:bg-teal-900/15'
                      }`}
                    >
                      <div className="font-mono font-extrabold text-sm text-navy-900 dark:text-white">{b.code}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">{b.zone}</div>
                      <div className="mt-2 font-mono text-[10px] font-bold text-teal-700 dark:text-teal-300">
                        {occupiedBy.length > 0 ? `ĐÃ GÁN: ${occupiedBy.join(', ')}` : '[Ô TRỐNG]'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {lab.labType === 'SCM_PLANNING' && (
            <div className="card-surface p-4">
              <div className="text-xs font-bold text-navy-900 dark:text-white mb-2">Biểu đồ Chi phí EOQ Trực quan (D=10,000 · S=$50 · H=$4)</div>
              <EOQCostChart annualDemand={10000} orderCost={50} holdingCost={4} />
            </div>
          )}

          {/* Workspace Form Tabs */}
          <div className="card-surface overflow-hidden">
            <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-3 pt-2 dark:border-[#1e314b] dark:bg-[#0f223b]">
              {sections.map((sec) => {
                const secFields = lab.fields.filter((f) => (f.section || 'General') === sec);
                const hasErr = secFields.some((f) => fieldResultMap.get(f.key)?.status === 'error' || fieldResultMap.get(f.key)?.status === 'missing');
                const allOk = grade && secFields.every((f) => fieldResultMap.get(f.key)?.status === 'correct');
                return (
                  <button
                    key={sec}
                    onClick={() => setActiveSection(sec)}
                    className={`rounded-t-lg px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
                      activeSection === sec
                        ? 'border-teal-600 bg-white text-teal-700 dark:bg-[#0b192e] dark:text-teal-300'
                        : 'border-transparent text-slate-600 hover:text-navy-900 dark:text-slate-300'
                    }`}
                  >
                    <span>{sec}</span>
                    {allOk && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                    {hasErr && <AlertCircle className="h-3.5 w-3.5 text-rose-500" />}
                  </button>
                );
              })}
            </div>

            <div className="p-5 space-y-4">
              {lab.fields
                .filter((f) => (f.section || 'General') === activeSection)
                .map((f) => {
                  const res = fieldResultMap.get(f.key);
                  const choices = f.matchType === 'option' ? OPTION_CHOICES[f.key] : undefined;

                  return (
                    <div
                      key={f.key}
                      className={`rounded-xl border p-4 space-y-2 transition ${
                        !res
                          ? 'border-slate-200 dark:border-[#233951]'
                          : res.status === 'correct'
                            ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-900/15'
                            : 'border-rose-400 bg-rose-50/40 dark:bg-rose-900/15'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold text-navy-900 dark:text-white">
                          {f.labelVi} <span className="font-normal text-slate-400">({f.labelEn})</span>
                        </label>
                        <span className="font-mono text-[10px] font-semibold text-slate-500">{f.weight}đ</span>
                      </div>

                      {choices ? (
                        <select
                          value={answers[f.key] || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [f.key]: e.target.value }))}
                          className="input-field"
                        >
                          <option value="">-- Chọn đáp án nghiệp vụ --</option>
                          {choices.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={f.matchType === 'numeric' ? 'number' : 'text'}
                          step="any"
                          value={answers[f.key] || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [f.key]: e.target.value }))}
                          placeholder={f.hintVi}
                          className="input-field font-mono"
                        />
                      )}

                      {res && (
                        <div className={`flex items-start gap-2 text-xs font-medium pt-1 ${res.status === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                          {res.status === 'correct' ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          )}
                          <span>{res.messageVi}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

              {/* Action Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#1e314b] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button onClick={handleCheck} disabled={checking} className="btn-primary">
                    <Send className="h-4 w-4" />
                    {checking ? 'Đang chấm điểm...' : 'Kiểm tra & Chấm điểm Nghiệp vụ'}
                  </button>
                  <button onClick={handleReset} className="btn-secondary">
                    <RotateCcw className="h-4 w-4" /> Làm lại
                  </button>
                  {modelSolution && (
                    <button onClick={() => setShowSolution(!showSolution)} className="btn-secondary">
                      <Eye className="h-4 w-4" /> {showSolution ? 'Ẩn lời giải' : 'Xem lời giải chuẩn'}
                    </button>
                  )}
                </div>
              </div>

              {errorMsg && <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{errorMsg}</div>}
              {xpMsg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800">🎉 {xpMsg}</div>}
            </div>
          </div>

          {/* Full State-Diff Feedback Summary */}
          {grade && (
            <div className={`card-surface p-5 border-l-4 space-y-3 ${grade.passed ? 'border-l-emerald-500' : 'border-l-rose-500'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                  Báo cáo Chấm điểm &amp; Phát hiện Sai lệch (State-Diff Diagnostics)
                </h2>
                <span className={`font-mono text-lg font-extrabold ${grade.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {grade.score} / 100
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200">{grade.summaryVi}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-50 dark:bg-[#11233c]">
                    <tr>
                      <th className="p-2">Trường dữ liệu</th>
                      <th className="p-2">Bạn nhập</th>
                      <th className="p-2">Chuẩn</th>
                      <th className="p-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                    {grade.fieldResults.map((r) => (
                      <tr key={r.key}>
                        <td className="p-2 font-semibold">{r.labelVi}</td>
                        <td className="p-2 font-mono">{r.userValue}</td>
                        <td className="p-2 font-mono text-teal-700 dark:text-teal-300">{showSolution || r.status === 'correct' ? r.expectedValue : '•••• (Xem lời giải)'}</td>
                        <td className="p-2">
                          <span className={`badge ${r.status === 'correct' ? 'bg-emerald-100 text-emerald-800' : r.status === 'missing' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                            {r.status === 'correct' ? '✓ Đúng' : r.status === 'missing' ? 'Thiếu' : 'Sai lệch'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {showSolution && modelSolution && (
            <div className="card-surface p-4 bg-navy-950 text-slate-100 font-mono text-xs space-y-1.5">
              <div className="text-teal-400 font-bold mb-1">ĐÁP ÁN MẪU (Model Solution):</div>
              {Object.entries(modelSolution).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-navy-800 pb-1">
                  <span className="text-slate-400">{k}:</span>
                  <span className="text-emerald-300 font-bold">{String(v)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

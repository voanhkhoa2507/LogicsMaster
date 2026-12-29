'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
  HelpCircle,
  PlayCircle,
  X,
  Workflow,
  FileCheck2,
  Layers,
} from 'lucide-react';
import type { LabFieldRule, LabGradeOutput } from '@/lib/lab-grader';
import { EOQCostChart } from '@/components/charts/AnalyticsCharts';
import { ProcessMapCanvas } from '@/components/simulation/ProcessMapCanvas';
import {
  EnterpriseControlTower,
  DEFAULT_CAPSTONE_STATE,
  type CapstoneTowerState,
} from '@/components/labs/EnterpriseControlTower';
import { useAuth } from '@/context/AuthContext';
import {
  submitLabAttempt,
  saveSimulationSession,
  readLocalSimulationSession,
} from '@/lib/client-store';
import { getScenarioBySlug } from '@/lib/simulation-scenarios';
import {
  hydrateSimulationState,
  serializeSimulationState,
  createInitialSimulationState,
} from '@/lib/simulation-engine';
import type { SimulationState } from '@/lib/simulation-types';
import { LAB_BY_SLUG } from '@/lib/curriculum';
import { safeJsonParse, cn } from '@/lib/utils';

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
  const {
    user,
    labSubmissions,
    simulationSessions,
    addLabSubmissionLocal,
    upsertSimulationSessionLocal,
  } = useAuth();

  const scenario = useMemo(() => getScenarioBySlug(lab.slug), [lab.slug]);
  const [simState, setSimState] = useState<SimulationState | null>(() =>
    scenario ? createInitialSimulationState(scenario) : null
  );
  const [capstoneState, setCapstoneState] = useState<CapstoneTowerState>(DEFAULT_CAPSTONE_STATE);
  const [viewMode, setViewMode] = useState<'SPLIT' | 'MAP' | 'WORKSPACE'>('SPLIT');

  // Restore persisted session from Firestore or localStorage once mounted
  useEffect(() => {
    if (!scenario) return;
    const saved =
      simulationSessions.find((s) => s.scenarioId === scenario.id) ||
      readLocalSimulationSession(scenario.id);
    if (saved) {
      setSimState(hydrateSimulationState(scenario, saved));
      if (saved.capstoneStateJson) {
        setCapstoneState(safeJsonParse<CapstoneTowerState>(saved.capstoneStateJson, DEFAULT_CAPSTONE_STATE));
      }
    }
  }, [scenario, simulationSessions]);

  const handleSimStateChange = (next: SimulationState) => {
    setSimState(next);
    if (!scenario) return;
    const serialized = serializeSimulationState(
      user?.id || 'guest',
      scenario,
      next,
      lab.labType === 'ENTERPRISE_CAPSTONE' ? (capstoneState as unknown as Record<string, unknown>) : null
    );
    upsertSimulationSessionLocal(serialized);
    saveSimulationSession(user?.id || null, serialized).catch(() => {});
  };

  const handleCapstoneChange = (nextCap: CapstoneTowerState) => {
    setCapstoneState(nextCap);
    if (!scenario || !simState) return;
    const serialized = serializeSimulationState(
      user?.id || 'guest',
      scenario,
      simState,
      nextCap as unknown as Record<string, unknown>
    );
    upsertSimulationSessionLocal(serialized);
    saveSimulationSession(user?.id || null, serialized).catch(() => {});
  };

  const sections = Array.from(new Set(lab.fields.map((f) => f.section || 'General')));
  const [activeSection, setActiveSection] = useState(sections[0] || 'General');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hintsShown, setHintsShown] = useState(0);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [checking, setChecking] = useState(false);
  const [grade, setGrade] = useState<LabGradeOutput | null>(null);
  const [modelSolution, setModelSolution] = useState<Record<string, unknown> | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [showWorkedExample, setShowWorkedExample] = useState(false);
  const [openHelpKey, setOpenHelpKey] = useState<string | null>(null);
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
  const tel = scenario?.telemetry;

  return (
    <div className="space-y-3">
      {/* Compact Operations Bar */}
      <div className="card-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/labs" className="text-slate-500 hover:text-petrol-600 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0a1628] text-petrol-300 shrink-0">
            {lab.code}
          </span>
          <h1 className="text-sm sm:text-base font-bold text-navy-900 dark:text-white truncate">
            {lab.titleVi}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {scenario?.workedExample && (
            <button
              type="button"
              onClick={() => setShowWorkedExample(true)}
              className="btn-secondary py-1 px-2.5 text-[11px]"
            >
              <PlayCircle className="h-3.5 w-3.5 text-petrol-600" />
              Xem mô phỏng ví dụ
            </button>
          )}
          <div className="hidden sm:flex rounded-md border border-[#dce2ea] overflow-hidden dark:border-slate-700">
            {(
              [
                { id: 'SPLIT', label: 'Đầy đủ', icon: Layers },
                { id: 'MAP', label: 'Sơ đồ', icon: Workflow },
                { id: 'WORKSPACE', label: 'Bài tập', icon: FileCheck2 },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setViewMode(m.id)}
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold transition',
                    viewMode === m.id
                      ? 'bg-petrol-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-[#0c1726] dark:text-slate-300'
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {m.label}
                </button>
              );
            })}
          </div>
          {grade ? (
            <span className={cn('status-pill font-mono', grade.passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800')}>
              {grade.score}/100 {grade.passed ? 'PASS' : 'CHƯA ĐẠT'}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-500">
              Lượt: {attempts} {initialBestScore !== null ? `· Cao nhất ${initialBestScore}%` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Prominent Simulation Notice (Customs Lab) */}
      {lab.simulationNoticeVi && (
        <div className="flex items-start gap-2.5 rounded-md border border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 dark:bg-amber-950/35 dark:border-amber-700 dark:text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <span>{lab.simulationNoticeVi}</span>
        </div>
      )}

      {/* Shipment Overview Telemetry Strip */}
      {tel && simState && (
        <div className="card-surface px-4 py-2.5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-[11px]">
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Shipment ID</div>
            <div className="font-mono font-bold text-petrol-700 dark:text-petrol-300 truncate">{tel.shipmentId}</div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Tuyến (POL→POD)</div>
            <div className="font-semibold truncate">{tel.origin} → {tel.destination}</div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Container / GW</div>
            <div className="font-mono font-semibold truncate">{tel.container} · {tel.grossWeight}</div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Incoterms</div>
            <div className="font-mono font-semibold truncate">{tel.incoterms}</div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">ETD / ETA</div>
            <div className="font-mono font-semibold tabular-nums truncate">
              {tel.baseEtd}{simState.metrics.etdDeltaDays !== 0 ? ` (${simState.metrics.etdDeltaDays > 0 ? '+' : ''}${simState.metrics.etdDeltaDays}d)` : ''}
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Chi phí mô phỏng</div>
            <div className="font-mono font-bold tabular-nums text-navy-900 dark:text-white">
              ${simState.metrics.totalCostUsd.toLocaleString()}
              {simState.metrics.costDeltaUsd !== 0 && (
                <span className="ml-1 text-[10px] text-amber-600">(+${simState.metrics.costDeltaUsd})</span>
              )}
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Tuân thủ / Rủi ro</div>
            <div className={cn('font-mono font-bold', simState.metrics.riskLevel === 'CRITICAL' || simState.metrics.riskLevel === 'HIGH' ? 'text-rose-600' : 'text-emerald-600')}>
              {simState.metrics.lcCompliance} · {simState.metrics.riskLevel}
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] uppercase text-slate-400">Deadline</div>
            <div className="font-medium text-amber-700 dark:text-amber-300 truncate" title={tel.deadlines}>{tel.deadlines}</div>
          </div>
        </div>
      )}

      {/* Enterprise 3PL Control Tower (ONLY for LAB-CAP-01) */}
      {lab.labType === 'ENTERPRISE_CAPSTONE' && (
        <EnterpriseControlTower state={capstoneState} onChange={handleCapstoneChange} />
      )}

      {/* Interactive Swimlane Process Map & Simulation Engine */}
      {scenario && simState && (viewMode === 'SPLIT' || viewMode === 'MAP') && (
        <ProcessMapCanvas
          scenario={scenario}
          state={simState}
          onStateChange={handleSimStateChange}
          returnPath={`/labs/${lab.slug}`}
          heightClass={viewMode === 'MAP' ? 'h-[580px]' : 'h-[400px]'}
        />
      )}

      {/* Operational Scenario Brief + Hands-on Workspace */}
      {(viewMode === 'SPLIT' || viewMode === 'WORKSPACE') && (
        <div className="grid xl:grid-cols-12 gap-4 items-start">
          {/* LEFT: Scenario Brief & Input Evidence */}
          <div className="xl:col-span-4 space-y-3">
            <div className="card-surface p-4 space-y-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-petrol-700 dark:text-petrol-300">
                1. Hồ sơ &amp; Dữ liệu Đầu vào
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{lab.summaryVi}</p>

              {emailData && (
                <div className="panel-inset p-3 text-xs space-y-1.5">
                  <div className="font-mono text-[10px] text-slate-500">FROM: {emailData.from}</div>
                  <div className="font-bold text-navy-900 dark:text-white">{emailData.subject}</div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{emailData.body}</p>
                </div>
              )}

              {summaryTable && (
                <div className="rounded-md border border-[#dce2ea] overflow-hidden dark:border-slate-800">
                  <table className="w-full text-[11px]">
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {summaryTable.map((row) => (
                        <tr key={row.label}>
                          <td className="bg-[#eff2f5] px-2.5 py-1.5 font-semibold text-slate-600 dark:bg-[#112035] dark:text-slate-300 w-2/5">{row.label}</td>
                          <td className="px-2.5 py-1.5 font-mono text-navy-900 dark:text-white">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {asnTable && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold">Biên bản Nhận hàng vs ASN:</div>
                  <div className="overflow-x-auto rounded border border-[#dce2ea] dark:border-slate-800">
                    <table className="w-full text-[10px] font-mono tabular-nums">
                      <thead className="bg-[#eff2f5] dark:bg-[#112035]">
                        <tr><th className="p-1.5 text-left font-sans">SKU</th><th className="p-1.5">ASN</th><th className="p-1.5">Thực</th><th className="p-1.5">Hỏng</th></tr>
                      </thead>
                      <tbody>
                        {asnTable.map((r) => (
                          <tr key={r.sku} className="border-t border-slate-100 dark:border-slate-800">
                            <td className="p-1.5 font-bold">{r.sku}<div className="font-sans font-normal text-slate-500">{r.tempZone}</div></td>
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
                <div className="rounded-md border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] dark:bg-amber-950/30 dark:border-amber-800/50">
                  <div className="font-bold text-amber-900 dark:text-amber-200 mb-1">Tồn kho các Lot SKU-C09:</div>
                  {fefoLots.map((l) => (
                    <div key={l.lot} className="flex justify-between font-mono tabular-nums">
                      <span>{l.lot} ({l.qty} thùng)</span>
                      <span className="font-bold">HSD: {l.expiry}</span>
                    </div>
                  ))}
                </div>
              )}

              {tmsOrders && (
                <div className="space-y-1.5 text-[11px]">
                  <div className="font-bold">Danh sách Đơn giao (DO):</div>
                  {tmsOrders.map((o) => (
                    <div key={o.id} className="rounded border border-[#dce2ea] p-2 dark:border-slate-800 flex justify-between">
                      <div><strong>{o.id}</strong> · {o.route}</div>
                      <span className="font-mono tabular-nums">{o.weightKg}kg / {o.cbm}m³</span>
                    </div>
                  ))}
                </div>
              )}
              {tmsFleet && (
                <div className="space-y-1.5 text-[11px]">
                  <div className="font-bold">Đội xe hiện có:</div>
                  {tmsFleet.map((fl) => (
                    <div key={fl.truck} className="panel-inset p-2 flex justify-between">
                      <span className="font-semibold">{fl.truck}</span>
                      <span className="font-mono tabular-nums">Max {fl.maxKg}kg / {fl.maxCbm}m³</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Progressive Hints */}
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1 text-amber-700 dark:text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5" /> Gợi ý ({hintsShown}/{lab.hints.length})
                  </span>
                  {hintsShown < lab.hints.length && (
                    <button
                      onClick={() => setHintsShown((h) => h + 1)}
                      className="text-xs font-semibold text-petrol-600 hover:underline"
                    >
                      + Mở gợi ý {hintsShown + 1}
                    </button>
                  )}
                </div>
                {lab.hints.slice(0, hintsShown).map((h, i) => (
                  <div key={i} className="rounded-md bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 dark:bg-amber-950/30 dark:border-amber-800/50 dark:text-amber-200">
                    {h}
                  </div>
                ))}
              </div>

              {lab.relatedLessonSlug && (
                <Link
                  href={`/lessons/${lab.relatedLessonSlug}?returnTo=${encodeURIComponent(`/labs/${lab.slug}`)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-petrol-600 hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Xem lại lý thuyết liên quan →
                </Link>
              )}
            </div>
          </div>

          {/* RIGHT: Interactive Operational Form Workspace & Diagnostics */}
          <div className="xl:col-span-8 space-y-4">
            {/* Specialized Visual Maps */}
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
                        className={cn(
                          'rounded-md border-2 p-3 text-xs',
                          isCold
                            ? 'border-sky-400 bg-sky-50/70 dark:bg-sky-950/30'
                            : 'border-petrol-400 bg-petrol-50/40 dark:bg-petrol-950/25'
                        )}
                      >
                        <div className="font-mono font-extrabold text-sm text-navy-900 dark:text-white">{b.code}</div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">{b.zone}</div>
                        <div className="mt-2 font-mono text-[10px] font-bold text-petrol-700 dark:text-petrol-300">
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

            {/* Segmented Objective Bar */}
            <div className="card-surface px-4 py-2.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase text-slate-500">Tiến độ trường dữ liệu:</span>
              <div className="flex-1 flex gap-1 min-w-[160px]">
                {lab.fields.map((f) => {
                  const res = fieldResultMap.get(f.key);
                  const color = !res
                    ? answers[f.key]
                      ? 'bg-petrol-500'
                      : 'bg-slate-200 dark:bg-slate-800'
                    : res.status === 'correct'
                      ? 'bg-emerald-500'
                      : 'bg-rose-500';
                  return (
                    <button
                      key={f.key}
                      title={f.labelVi}
                      onClick={() => setActiveSection(f.section || 'General')}
                      className={cn('h-2 flex-1 rounded-sm transition-all', color)}
                    />
                  );
                })}
              </div>
              <span className="font-mono text-xs font-bold tabular-nums">
                {grade ? `${grade.correctCount}/${lab.fields.length}` : `${Object.values(answers).filter(Boolean).length}/${lab.fields.length}`}
              </span>
            </div>

            {/* Form Tabs */}
            <div className="card-surface overflow-hidden">
              <div className="flex flex-wrap gap-1 border-b border-[#dce2ea] bg-[#eff2f5] px-3 pt-2 dark:border-slate-800 dark:bg-[#0f1d30]">
                {sections.map((sec) => {
                  const secFields = lab.fields.filter((f) => (f.section || 'General') === sec);
                  const hasErr = secFields.some((f) => fieldResultMap.get(f.key)?.status === 'error' || fieldResultMap.get(f.key)?.status === 'missing');
                  const allOk = grade && secFields.every((f) => fieldResultMap.get(f.key)?.status === 'correct');
                  return (
                    <button
                      key={sec}
                      onClick={() => setActiveSection(sec)}
                      className={cn(
                        'rounded-t-md px-3 py-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5',
                        activeSection === sec
                          ? 'border-petrol-600 bg-white text-petrol-700 dark:bg-[#0c1726] dark:text-petrol-300'
                          : 'border-transparent text-slate-600 hover:text-navy-900 dark:text-slate-300'
                      )}
                    >
                      <span>{sec}</span>
                      {allOk && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                      {hasErr && <AlertCircle className="h-3.5 w-3.5 text-rose-500" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 sm:p-5 space-y-3.5">
                {lab.fields
                  .filter((f) => (f.section || 'General') === activeSection)
                  .map((f) => {
                    const res = fieldResultMap.get(f.key);
                    const choices = f.matchType === 'option' ? OPTION_CHOICES[f.key] : undefined;
                    const help = scenario?.fieldHelps?.[f.key];
                    const showHelp = openHelpKey === f.key;

                    return (
                      <div
                        key={f.key}
                        className={cn(
                          'rounded-md border p-3.5 space-y-2 transition',
                          !res
                            ? 'border-[#dce2ea] dark:border-slate-800'
                            : res.status === 'correct'
                              ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/25'
                              : 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/25'
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-xs font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                            <span>{f.labelVi}</span>
                            <span className="font-normal text-slate-400">({f.labelEn})</span>
                            {help && (
                              <button
                                type="button"
                                onClick={() => setOpenHelpKey(showHelp ? null : f.key)}
                                title="Xem hướng dẫn nghiệp vụ cho trường này"
                                className="text-petrol-600 hover:text-petrol-700"
                              >
                                <HelpCircle className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </label>
                          <span className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums">{f.weight}đ</span>
                        </div>

                        {help && showHelp && (
                          <div className="panel-inset p-3 text-[11px] space-y-1 text-slate-700 dark:text-slate-200">
                            <div><strong>Mục đích:</strong> {help.purpose}</div>
                            <div><strong>Tại sao quan trọng:</strong> {help.whyImportant}</div>
                            <div><strong>Ví dụ thực tế:</strong> <span className="font-mono">{help.example}</span></div>
                            <div className="text-amber-800 dark:text-amber-300"><strong>Lỗi thường gặp:</strong> {help.commonMistake}</div>
                            <div className="text-petrol-700 dark:text-petrol-300"><strong>Chứng từ liên quan:</strong> {help.linkedDoc}</div>
                          </div>
                        )}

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
                          <div className={cn('flex items-start gap-2 text-xs font-medium pt-1', res.status === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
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

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <button onClick={handleCheck} disabled={checking} className="btn-primary text-xs">
                    <Send className="h-3.5 w-3.5" />
                    {checking ? 'Đang chấm điểm...' : 'Kiểm tra & Chấm điểm Nghiệp vụ'}
                  </button>
                  <button onClick={handleReset} className="btn-secondary text-xs">
                    <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                  </button>
                  {modelSolution && (
                    <button onClick={() => setShowSolution(!showSolution)} className="btn-secondary text-xs">
                      <Eye className="h-3.5 w-3.5" /> {showSolution ? 'Ẩn lời giải' : 'Xem lời giải chuẩn'}
                    </button>
                  )}
                </div>

                {errorMsg && <div className="rounded-md bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{errorMsg}</div>}
                {xpMsg && <div className="rounded-md bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800">🎉 {xpMsg}</div>}
              </div>
            </div>

            {/* State-Diff Diagnostics Report */}
            {grade && (
              <div className={cn('card-surface p-5 border-l-[3px] space-y-3', grade.passed ? 'border-l-emerald-500' : 'border-l-rose-500')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                    Báo cáo Chấm điểm &amp; Phát hiện Sai lệch (State-Diff Diagnostics)
                  </h2>
                  <span className={cn('font-mono text-lg font-extrabold tabular-nums', grade.passed ? 'text-emerald-600' : 'text-rose-600')}>
                    {grade.score} / 100
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200">{grade.summaryVi}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-[#eff2f5] dark:bg-[#112035]">
                      <tr>
                        <th className="p-2">Trường dữ liệu</th>
                        <th className="p-2">Bạn nhập</th>
                        <th className="p-2">Chuẩn</th>
                        <th className="p-2">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {grade.fieldResults.map((r) => (
                        <tr key={r.key}>
                          <td className="p-2 font-semibold">{r.labelVi}</td>
                          <td className="p-2 font-mono">{r.userValue}</td>
                          <td className="p-2 font-mono text-petrol-700 dark:text-petrol-300">{showSolution || r.status === 'correct' ? r.expectedValue : '••••'}</td>
                          <td className="p-2">
                            <span className={cn('status-pill', r.status === 'correct' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : r.status === 'missing' ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-rose-50 border-rose-300 text-rose-800')}>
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
              <div className="rounded-lg border border-slate-800 p-4 bg-[#0a1628] text-slate-100 font-mono text-xs space-y-1.5">
                <div className="text-petrol-300 font-bold mb-1">ĐÁP ÁN MẪU (Model Solution):</div>
                {Object.entries(modelSolution).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">{k}:</span>
                    <span className="text-emerald-300 font-bold">{String(v)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Worked Example Modal ("Xem mô phỏng ví dụ" — separate non-spoiler shipment!) */}
      {showWorkedExample && scenario?.workedExample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060d17]/65" onClick={() => setShowWorkedExample(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-lg border border-[#dce2ea] bg-white p-5 shadow-elevated space-y-4 dark:border-slate-700 dark:bg-[#0c1726]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-petrol-600">Worked Example Walkthrough</div>
                <h3 className="text-base font-bold text-navy-900 dark:text-white">{scenario.workedExample.titleVi}</h3>
              </div>
              <button type="button" onClick={() => setShowWorkedExample(false)} className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{scenario.workedExample.contextVi}</p>
            <div className="space-y-2">
              {scenario.workedExample.steps.map((s) => (
                <div key={s.step} className="panel-inset p-3 text-xs space-y-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-navy-900 dark:text-white">Bước {s.step}: {s.fieldLabel}</span>
                    <span className="font-mono font-bold text-petrol-700 dark:text-petrol-300">{s.sampleInput}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px]">{s.reasoningVi}</p>
                </div>
              ))}
            </div>
            <div className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              {scenario.workedExample.disclaimerVi}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

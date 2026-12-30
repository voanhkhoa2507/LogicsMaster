'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Send,
  Scale,
  Clock,
  TrendingUp,
  ShieldCheck,
  Users,
  Sparkles,
  Mail,
  Compass,
  ClipboardCheck,
  Paperclip,
  FileText,
  FileSpreadsheet,
  Landmark,
} from 'lucide-react';
import type { CaseDecisionNode, CaseGradeResult, CaseRubricWeight } from '@/lib/case-grader';
import { SimulationVisualStage } from '@/components/simulation/SimulationVisualStage';
import { OpsInboxPanel, type OpsReplyOption } from '@/components/simulation/OpsInboxPanel';
import { StepMentorDrawer } from '@/components/simulation/StepMentorDrawer';
import { AttachmentViewerModal } from '@/components/simulation/AttachmentViewerModal';
import { getAttachmentsBySlug } from '@/lib/lab-attachments';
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

// Friendly Vietnamese labels for raw inputData keys (#4)
const CASE_INPUT_LABELS: Record<string, string> = {
  shipment: 'Thông tin lô hàng',
  lcConstraint: 'Ràng buộc Thư tín dụng (L/C)',
  originalVessel: 'Tàu gốc bị hủy / ảnh hưởng',
  optionsSummary: 'Tóm tắt phương án khả dụng',
  customerMsg: 'Tin nhắn khách hàng',
  disputeNote: 'Ghi chú khiếu nại',
  invoice: 'Hóa đơn thương mại (CI)',
  packingList: 'Phiếu đóng gói (P/L)',
  coIssued: 'C/O đã phát hành',
  proposedHs: 'Mã HS dự kiến khai báo',
  taxDiff: 'Chênh lệch thuế ước tính',
  systemStock: 'Tồn kho trên hệ thống WMS',
  actualCounted: 'Số lượng kiểm đếm thực tế',
  expiryAlert: 'Cảnh báo hạn sử dụng',
  truckStatus: 'Trạng thái xe giao hàng',
  slaWindow: 'Khung giờ cam kết (SLA)',
  penalty: 'Mức phạt trễ hạn dự kiến',
  demandSpike: 'Biến động nhu cầu',
  stockCoverage: 'Số ngày tồn kho đủ chạy',
  leadTime: 'Lead Time nhà cung cấp',
};

const CASE_STEPS = [
  { id: 1 as const, label: 'Hồ sơ & Khủng hoảng', icon: Mail },
  { id: 2 as const, label: 'Bản đồ & Ra quyết định', icon: Compass },
  { id: 3 as const, label: 'Phản hồi & Chấm Rubric', icon: ClipboardCheck },
];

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

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mentorOpen, setMentorOpen] = useState(false);
  const dossierFiles = useMemo(() => getAttachmentsBySlug(caseStudy.slug), [caseStudy.slug]);
  const [openAttachmentId, setOpenAttachmentId] = useState<string | null>(null);
  const [readAttachmentIds, setReadAttachmentIds] = useState<string[]>([]);

  const handleOpenAttachment = (id: string) => {
    setOpenAttachmentId(id);
    setReadAttachmentIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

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

  // UNIFIED Decision Sync: picking any option on the single decision panel updates React Flow + World Map + KPI Strip 1:1!
  const handleSelectOption = (nodeId: string, optionId: string, optionIdx: number) => {
    setSelectedChoices((p) => ({ ...p, [nodeId]: optionId }));
    if (scenario && simState && scenario.incidents[0] && nodeId === caseStudy.decisionNodes[0]?.id) {
      const inc = scenario.incidents[0];
      const matched =
        inc.options.find((o) => o.id === optionId) ||
        inc.options[optionIdx] ||
        inc.options[0];
      if (matched) {
        const res = resolveIncidentDecision(scenario, simState, inc.id, matched.id);
        persistSim(res.state);
      }
    }
  };

  const replyOptions: OpsReplyOption[] = useMemo(
    () => [
      {
        id: 'cr_pro',
        labelVi: 'Báo ngay sự cố, đính kèm bảng so sánh chi phí vs rủi ro và đề nghị xác nhận bằng văn bản trước Cut-off.',
        previewBodyVi: `Kính gửi anh/chị,\nVề lô hàng ${caseStudy.code}, chúng tôi vừa nhận thông báo sự cố phát sinh và muốn đề xuất phương án xử lý kèm phân tích chi phí – tiến độ – tuân thủ. Kính nhờ anh/chị phản hồi xác nhận bằng email trước giờ cắt máng để chúng tôi kịp triển khai bảo vệ quyền lợi lô hàng.`,
        quality: 'OPTIMAL',
        feedbackVi: 'Chuẩn xử lý khủng hoảng Logistics: minh bạch, định lượng rõ tác động và luôn xin phê duyệt bằng văn bản.',
      },
      {
        id: 'cr_delay',
        labelVi: 'Chờ đến khi xong hết mọi thủ tục mới báo một thể để tránh làm khách lo lắng.',
        previewBodyVi: 'Hiện lô hàng đang xử lý điều chỉnh lịch, khi nào có B/L chính thức bên em sẽ thông báo anh/chị sau.',
        quality: 'RISKY',
        feedbackVi: 'Rủi ro nghiêm trọng: che giấu sự cố khiến mất thời gian vàng xử lý L/C, Cut-off và làm sụp đổ niềm tin khách hàng.',
      },
    ],
    [caseStudy.code]
  );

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
  const decidedCount = Object.keys(selectedChoices).length;

  return (
    <div className="space-y-4">
      {/* Slim Header Bar */}
      <div className="card-surface px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/cases" className="text-slate-500 hover:text-petrol-600 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0a1628] text-amber-300 shrink-0">
            {caseStudy.code}
          </span>
          <h1 className="text-sm sm:text-base font-bold text-navy-900 dark:text-white truncate">
            {caseStudy.titleVi}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMentorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-petrol-300 bg-petrol-50 px-2.5 py-1.5 text-[11px] font-semibold text-petrol-800 hover:bg-petrol-100 dark:border-petrol-700 dark:bg-petrol-950/40 dark:text-petrol-300"
          >
            <Sparkles className="h-3.5 w-3.5" /> Cố vấn tình huống
          </button>
          <span className="status-pill bg-amber-50 text-amber-800 border-amber-300 font-mono text-[10px]">
            {caseStudy.level}
          </span>
        </div>
      </div>

      {/* 3-Step Guided Case Flow (#1) */}
      <div className="card-surface p-2 grid grid-cols-3 gap-2">
        {CASE_STEPS.map((cs) => {
          const Icon = cs.icon;
          const active = step === cs.id;
          const done =
            (cs.id === 1 && step > 1) ||
            (cs.id === 2 && decidedCount >= caseStudy.decisionNodes.length) ||
            (cs.id === 3 && Boolean(result));
          return (
            <button
              key={cs.id}
              type="button"
              onClick={() => setStep(cs.id)}
              className={cn(
                'flex items-center justify-center sm:justify-start gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition border',
                active
                  ? 'border-petrol-600 bg-petrol-50/80 text-petrol-800 dark:bg-petrol-950/40 dark:text-petrol-200'
                  : done
                    ? 'border-emerald-200 bg-emerald-50/40 text-emerald-800 dark:border-emerald-900/60 dark:text-emerald-300'
                    : 'border-transparent text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#112035]'
              )}
            >
              <span
                className={cn(
                  'flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px]',
                  active ? 'bg-petrol-600 text-white' : done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                )}
              >
                {done && !active ? <CheckCircle2 className="h-3.5 w-3.5" /> : cs.id}
              </span>
              <Icon className="h-3.5 w-3.5 hidden sm:inline shrink-0" />
              <span className="truncate">{cs.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================
          STEP 1: HỒ SƠ & HỘP THƯ KHỦNG HOẢNG
      ====================================================== */}
      {step === 1 && (
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-4">
            <OpsInboxPanel
              title="Thông báo Khủng hoảng đến (Ops Inbox)"
              from="Carrier / Ops Desk · Urgent Alert"
              subject={caseStudy.titleVi}
              body={caseStudy.contextVi}
              alertNote={caseStudy.problemTriggerVi}
              isUrgent
              attachments={dossierFiles}
              readAttachmentIds={readAttachmentIds}
              onOpenAttachment={handleOpenAttachment}
              replyOptions={replyOptions}
              onInsertReply={(txt) => {
                setWrittenAnalysis((prev) => (prev ? `${prev}\n\n${txt}` : txt));
                setStep(3);
              }}
            />

            {scenario?.initialTimeline && scenario.initialTimeline.length > 0 && (
              <div className="card-surface p-5 space-y-3">
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Dòng thời gian Sự kiện (Timeline)</h2>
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
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Dữ liệu &amp; Bằng chứng Đầu vào</h2>
                <span className="font-mono text-[10px] text-slate-500">Vai trò: {caseStudy.learnerRoleVi}</span>
              </div>
              <div className="space-y-2 text-xs">
                {Object.entries(caseStudy.inputData).map(([k, v]) => (
                  <div key={k} className="panel-inset p-3">
                    <div className="font-semibold text-[11px] text-petrol-700 dark:text-petrol-300">
                      {CASE_INPUT_LABELS[k] || k}
                    </div>
                    <div className="text-navy-900 dark:text-white mt-0.5 leading-relaxed">{String(v)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-4 space-y-2">
              <div className="text-xs font-bold text-navy-900 dark:text-white">Mục tiêu xử lý tình huống:</div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {caseStudy.objectives.map((o) => (
                  <li key={o} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-petrol-600 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button type="button" onClick={() => setStep(2)} className="btn-primary w-full py-3 text-sm">
              Tiếp theo: Xem Bản đồ &amp; Ra quyết định
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          STEP 2: BẢN ĐỒ HIỆN TRƯỜNG & QUYẾT ĐỊNH DUY NHẤT (Unified!)
      ====================================================== */}
      {step === 2 && (
        <div className="space-y-4">
          {/* Live Reactive KPI Strip (accurately reflects initial crisis state!) */}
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
                  <TrendingUp className="h-3 w-3" /> Chi phí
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
                <div className="font-mono text-[10px] uppercase text-slate-400">Tuyến</div>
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

          {/* Unified Visual Map (hideInlineIncidentPanel=true so NO duplicate decision buttons!) */}
          {scenario && simState && (
            <SimulationVisualStage
              scenario={scenario}
              state={simState}
              onStateChange={persistSim}
              returnPath={`/cases/${caseStudy.slug}`}
              hideInlineIncidentPanel
              swimlaneHeightClass="h-[380px]"
            />
          )}

          {/* Compact Evidence Attachment Strip in Step 2 */}
          {dossierFiles.length > 0 && (
            <div className="card-surface px-4 py-2.5 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1 mr-1">
                <Paperclip className="h-3.5 w-3.5 text-petrol-600" /> Hồ sơ bằng chứng:
              </span>
              {dossierFiles.map((att) => (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => handleOpenAttachment(att.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:border-petrol-500 hover:bg-petrol-50/50 transition dark:border-slate-700 dark:bg-[#112035] dark:text-slate-100"
                >
                  {att.kind === 'SPREADSHEET' ? (
                    <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                  ) : att.kind === 'SWIFT_MT700' ? (
                    <Landmark className="h-3.5 w-3.5 text-violet-600" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 text-sky-600" />
                  )}
                  <span>{att.displayTitleVi}</span>
                </button>
              ))}
            </div>
          )}

          {/* ONE SINGLE UNIFIED DECISION PANEL */}
          <div className="space-y-4">
            {caseStudy.decisionNodes.map((node, nodeIdx) => (
              <div key={node.id} className="card-surface p-5 space-y-3 border-l-4 border-l-petrol-600">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white">{node.questionVi}</h3>
                  {nodeIdx === 0 && (
                    <span className="font-mono text-[10px] text-slate-500">
                      Đồng bộ trực tiếp lên bản đồ &amp; chỉ số KPI phía trên
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {node.options.map((opt, optIdx) => {
                    const checked = selectedChoices[node.id] === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={cn(
                          'flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer text-xs transition',
                          checked
                            ? 'border-petrol-600 bg-petrol-50/70 dark:bg-petrol-950/35'
                            : 'border-[#dce2ea] hover:border-petrol-400 dark:border-slate-700'
                        )}
                      >
                        <input
                          type="radio"
                          name={node.id}
                          checked={checked}
                          onChange={() => handleSelectOption(node.id, opt.id, optIdx)}
                          className="mt-0.5 accent-petrol-600"
                        />
                        <div>
                          <span className="font-mono text-[10px] font-bold text-slate-400 mr-1.5">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="text-navy-900 dark:text-slate-100 leading-relaxed">{opt.labelVi}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
              <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Hồ sơ
            </button>
            <button type="button" onClick={() => setStep(3)} className="btn-primary py-2.5 px-5 text-sm">
              Tiếp theo: Viết Phản hồi &amp; Chấm điểm Rubric
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          STEP 3: VIẾT PHẢN HỒI & ĐÁNH GIÁ RUBRIC
      ====================================================== */}
      {step === 3 && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 space-y-5">
            <form onSubmit={handleSubmit} className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-bold text-navy-900 dark:text-white">
                  Phân tích &amp; Kế hoạch Hành động của bạn (Chấm theo Rubric công khai)
                </label>
                <span className="font-mono text-[10px] text-slate-500">
                  Đã chọn {decidedCount}/{caseStudy.decisionNodes.length} quyết định
                </span>
              </div>
              <textarea
                rows={6}
                value={writtenAnalysis}
                onChange={(e) => setWrittenAnalysis(e.target.value)}
                placeholder="Trình bày lập luận chi phí – rủi ro – tuân thủ và email phản hồi khách hàng/đối tác..."
                className="input-field"
              />
              {errorMsg && <div className="text-xs text-rose-600">{errorMsg}</div>}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary text-xs">
                  ← Xem lại Quyết định
                </button>
                <button type="submit" disabled={submitting} className="btn-primary text-xs px-5">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Đang chấm điểm Rubric...' : 'Nộp Phương án & Chấm điểm'}
                </button>
              </div>
            </form>

            {/* Post-Mortem Evaluation */}
            {result && (
              <div className="space-y-4">
                <div className="card-surface p-5 border-l-4 border-l-emerald-500 space-y-3">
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
      )}

      {/* Contextual Mentor Sidekick Drawer (#6) */}
      <StepMentorDrawer
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        title={caseStudy.titleVi}
        domain={caseStudy.domain}
        activeNode={scenario?.nodes.find((n) => n.id === simState?.currentNodeId) || scenario?.nodes[0]}
        scenario={scenario}
        relatedLessonSlug={caseStudy.relatedLessonSlug}
        returnPath={`/cases/${caseStudy.slug}`}
      />

      {/* Authentic Interactive Dossier Viewer Modal */}
      <AttachmentViewerModal
        attachments={dossierFiles}
        activeId={openAttachmentId}
        readIds={readAttachmentIds}
        onSelect={handleOpenAttachment}
        onClose={() => setOpenAttachmentId(null)}
      />
    </div>
  );
}

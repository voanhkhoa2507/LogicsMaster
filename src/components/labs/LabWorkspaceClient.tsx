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
  ArrowRight,
  HelpCircle,
  PlayCircle,
  X,
  FileText,
  Sparkles,
  Mail,
  Compass,
  Wrench,
  ClipboardCheck,
  LayoutGrid,
  Zap,
  Paperclip,
  Download,
  FileSpreadsheet,
  Landmark,
} from 'lucide-react';
import type { LabFieldRule, LabGradeOutput } from '@/lib/lab-grader';
import { EOQCostChart } from '@/components/charts/AnalyticsCharts';
import { SimulationVisualStage } from '@/components/simulation/SimulationVisualStage';
import { LogisticsWorldMap } from '@/components/simulation/LogisticsWorldMap';
import { DocumentWorkbench } from '@/components/labs/DocumentWorkbench';
import { OpsInboxPanel, type OpsReplyOption } from '@/components/simulation/OpsInboxPanel';
import { StepMentorDrawer } from '@/components/simulation/StepMentorDrawer';
import { AttachmentViewerModal } from '@/components/simulation/AttachmentViewerModal';
import { getAttachmentsBySlug } from '@/lib/lab-attachments';
import { downloadAttachmentFile } from '@/lib/attachment-export';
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
  triggerManualIncident,
  resolveIncidentDecision,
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

const DOC_WORKBENCH_DEFAULT_TYPES = new Set(['DOCUMENTATION', 'CUSTOMS', 'AIR_OPS']);

function buildLabReplyOptions(labCode: string): OpsReplyOption[] {
  return [
    {
      id: 'reply_pro',
      labelVi: 'Xác nhận đã nhận đủ thông tin lô hàng, nêu rõ mốc Cut-off cần lưu ý và cam kết gửi bản nháp kiểm tra.',
      previewBodyVi: `Chào anh/chị, đội ngũ LogiMaster đã tiếp nhận yêu cầu cho lô ${labCode}. Chúng tôi đang rà soát chứng từ/thông số hàng hóa, đối chiếu lịch trình và sẽ gửi bản nháp để anh/chị xác nhận trước giờ Cut-off.`,
      quality: 'OPTIMAL',
      feedbackVi: 'Phản hồi chuẩn nghiệp vụ: chủ động xác nhận phạm vi công việc, nêu mốc kiểm soát và bảo đảm bước duyệt chéo.',
    },
    {
      id: 'reply_vague',
      labelVi: 'Trả lời ngắn "Đã nhận, khi nào xong sẽ báo lại" mà không nhắc thời hạn hay hồ sơ cần kiểm.',
      previewBodyVi: 'Bên em nhận được mail rồi ạ, có gì xong em gửi lại sau nhé.',
      quality: 'OK',
      feedbackVi: 'Thiếu chuyên nghiệp: không nêu rõ thời gian phản hồi dự kiến hoặc yêu cầu xác nhận thông tin quan trọng.',
    },
    {
      id: 'reply_risk',
      labelVi: 'Phát hành ngay chứng từ gốc / chốt booking luôn không chờ khách duyệt lại số liệu.',
      previewBodyVi: 'Chúng tôi sẽ xuất thẳng chứng từ gốc ngay hôm nay để kịp tiến độ mà không cần gửi nháp.',
      quality: 'RISKY',
      feedbackVi: 'Rủi ro cao! Mọi sai sót trên B/L gốc hoặc Booking chốt nhầm đều phát sinh phí sửa đổi và nguy cơ bất hợp lệ L/C.',
    },
  ];
}

const MISSION_STEPS = [
  { id: 1 as const, label: 'Hồ sơ & Nhiệm vụ', icon: Mail, desc: 'Đọc email & nắm bối cảnh' },
  { id: 2 as const, label: 'Bản đồ Thực tế', icon: Compass, desc: 'Xem Kho · Xe · Cảng · Tàu' },
  { id: 3 as const, label: 'Thực hành Nghiệp vụ', icon: Wrench, desc: 'Điền chứng từ & tính toán' },
  { id: 4 as const, label: 'Sự cố & Chấm điểm', icon: ClipboardCheck, desc: 'Xử lý tình huống & nộp bài' },
];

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
  const [capstoneAlerts, setCapstoneAlerts] = useState<number>(0);

  // Guided 4-Step Mission State (#1)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [allInOneMode, setAllInOneMode] = useState(false);

  // Document Workbench vs Form toggle (#3)
  const [inputMode, setInputMode] = useState<'DOC' | 'FORM'>(() =>
    DOC_WORKBENCH_DEFAULT_TYPES.has(lab.labType) ? 'DOC' : 'FORM'
  );

  // Contextual Mentor Sidekick (#6) & Authentic Dossier Viewer
  const [mentorOpen, setMentorOpen] = useState(false);
  const dossierFiles = useMemo(() => getAttachmentsBySlug(lab.slug), [lab.slug]);
  const [openAttachmentId, setOpenAttachmentId] = useState<string | null>(null);
  const [readAttachmentIds, setReadAttachmentIds] = useState<string[]>([]);

  const handleOpenAttachment = (id: string) => {
    setOpenAttachmentId(id);
    setReadAttachmentIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  // Restore persisted simulation session once mounted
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

  const sections = useMemo(
    () => Array.from(new Set(lab.fields.map((f) => f.section || 'General'))),
    [lab.fields]
  );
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

  const completedSections = useMemo(
    () =>
      sections.filter((sec) => {
        const secFields = lab.fields.filter((f) => (f.section || 'General') === sec);
        return secFields.length > 0 && secFields.every((f) => Boolean(answers[f.key]?.trim()));
      }),
    [sections, lab.fields, answers]
  );

  const filledCount = Object.values(answers).filter((v) => v?.trim()).length;
  const activeIncident = useMemo(() => {
    if (!scenario || !simState?.activeIncidentId) return null;
    return scenario.incidents.find((i) => i.id === simState.activeIncidentId) || null;
  }, [scenario, simState?.activeIncidentId]);

  const activeNodeForMentor = useMemo(() => {
    if (!scenario) return null;
    return (
      scenario.nodes.find((n) => n.linkedSection === activeSection) ||
      scenario.nodes.find((n) => n.id === simState?.currentNodeId) ||
      scenario.nodes[0] ||
      null
    );
  }, [scenario, activeSection, simState?.currentNodeId]);

  const lastResolvedInfo = useMemo(() => {
    if (!scenario || !simState) return null;
    const entries = Object.entries(simState.resolvedDecisions);
    if (entries.length === 0) return null;
    const [incId, optId] = entries[entries.length - 1];
    const inc = scenario.incidents.find((i) => i.id === incId);
    const opt = inc?.options.find((o) => o.id === optId);
    return inc && opt ? { inc, opt } : null;
  }, [scenario, simState]);

  const handleJumpToSection = (sectionName: string) => {
    if (sections.includes(sectionName)) {
      setActiveSection(sectionName);
      if (!allInOneMode) setStep(3);
    }
  };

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
      if (!allInOneMode) setStep(4);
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
  const activeSecIdx = sections.indexOf(activeSection);

  const showStep1 = allInOneMode || step === 1;
  const showStep2 = allInOneMode || step === 2;
  const showStep3 = allInOneMode || step === 3;
  const showStep4 = allInOneMode || step === 4;

  const attachments = useMemo(() => {
    if (lab.labType === 'DOCUMENTATION') return ['Sales_Contract_CIF.pdf', 'LC_MT700_Draft.pdf', 'Tally_Sheet_300bags.xlsx'];
    if (lab.labType === 'CUSTOMS') return ['Commercial_Invoice.pdf', 'Packing_List.pdf', 'CO_CPTPP_Draft.pdf'];
    if (lab.labType === 'AIR_OPS') return ['MSDS_Lithium.pdf', 'Rate_Card_TACT.xlsx'];
    if (lab.labType === 'WAREHOUSE_WMS') return ['ASN_Inbound_List.xlsx', 'Cold_Zone_Map.pdf'];
    if (lab.labType === 'ENTERPRISE_CAPSTONE') return ['Customer_RFQ_3PL.pdf', 'Carrier_Tariff_Sheet.xlsx'];
    return ['RFQ_Email_Brief.pdf', 'Schedule_Tariff.xlsx'];
  }, [lab.labType]);

  // Shared reference sidebar block used in Step 3
  const renderReferencePanel = () => (
    <div className="space-y-3">
      {/* Authentic Clickable Dossier Attachments */}
      {dossierFiles.length > 0 && (
        <div className="card-surface overflow-hidden">
          <div className="bg-[#0a1628] text-white px-3.5 py-2 font-mono text-[10px] font-bold uppercase flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Paperclip className="h-3.5 w-3.5 text-petrol-300" />
              Hồ sơ Đính kèm ({dossierFiles.length})
            </span>
            <span className="text-slate-400">
              {dossierFiles.filter((f) => readAttachmentIds.includes(f.id)).length}/{dossierFiles.length} đã xem
            </span>
          </div>
          <div className="p-2 space-y-1.5">
            {dossierFiles.map((att) => {
              const isSheet = att.kind === 'SPREADSHEET';
              const isSwift = att.kind === 'SWIFT_MT700';
              const isRead = readAttachmentIds.includes(att.id);
              return (
                <div
                  key={att.id}
                  onClick={() => handleOpenAttachment(att.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-md border px-2.5 py-2 cursor-pointer transition text-xs',
                    isRead
                      ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/60 hover:border-petrol-500 dark:border-slate-700 dark:bg-[#112035]'
                  )}
                >
                  {isSheet ? (
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : isSwift ? (
                    <Landmark className="h-4 w-4 text-violet-600 shrink-0" />
                  ) : (
                    <FileText className="h-4 w-4 text-sky-600 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-navy-900 dark:text-white truncate">{att.displayTitleVi}</div>
                    <div className="font-mono text-[9.5px] text-slate-500 truncate">{att.filename}</div>
                  </div>
                  <button
                    type="button"
                    title={`Tải về ${att.filename}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadAttachmentFile(att);
                    }}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-petrol-700 dark:hover:bg-[#0c1726]"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {summaryTable && (
        <div className="card-surface overflow-hidden">
          <div className="bg-[#eff2f5] dark:bg-[#0f1d30] px-3.5 py-2 font-mono text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300 border-b border-[#dce2ea] dark:border-slate-800">
            Bảng dữ liệu tham chiếu
          </div>
          <table className="w-full text-[11px]">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {summaryTable.map((row) => (
                <tr key={row.label}>
                  <td className="px-3 py-2 font-semibold text-slate-500 dark:text-slate-400 w-2/5">{row.label}</td>
                  <td className="px-3 py-2 font-mono text-navy-900 dark:text-white">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {asnTable && (
        <div className="card-surface p-3.5 space-y-2">
          <div className="text-xs font-bold text-navy-900 dark:text-white">Biên bản Nhận hàng vs ASN</div>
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
        <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-[11px] dark:bg-amber-950/30 dark:border-amber-800/50 space-y-1">
          <div className="font-bold text-amber-900 dark:text-amber-200">Tồn kho các Lot SKU-C09:</div>
          {fefoLots.map((l) => (
            <div key={l.lot} className="flex justify-between font-mono tabular-nums">
              <span>{l.lot} ({l.qty} thùng)</span>
              <span className="font-bold">HSD: {l.expiry}</span>
            </div>
          ))}
        </div>
      )}

      {tmsOrders && (
        <div className="card-surface p-3.5 space-y-1.5 text-[11px]">
          <div className="font-bold text-navy-900 dark:text-white">Danh sách Đơn giao (DO):</div>
          {tmsOrders.map((o) => (
            <div key={o.id} className="rounded border border-[#dce2ea] p-2 dark:border-slate-800 flex justify-between">
              <div><strong>{o.id}</strong> · {o.route}</div>
              <span className="font-mono tabular-nums">{o.weightKg}kg / {o.cbm}m³</span>
            </div>
          ))}
        </div>
      )}

      {tmsFleet && (
        <div className="card-surface p-3.5 space-y-1.5 text-[11px]">
          <div className="font-bold text-navy-900 dark:text-white">Đội xe hiện có:</div>
          {tmsFleet.map((fl) => (
            <div key={fl.truck} className="panel-inset p-2 flex justify-between">
              <span className="font-semibold">{fl.truck}</span>
              <span className="font-mono tabular-nums">Max {fl.maxKg}kg / {fl.maxCbm}m³</span>
            </div>
          ))}
        </div>
      )}

      {/* Progressive Hints */}
      <div className="card-surface p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
            <Lightbulb className="h-3.5 w-3.5" /> Gợi ý ({hintsShown}/{lab.hints.length})
          </span>
          {hintsShown < lab.hints.length && (
            <button
              type="button"
              onClick={() => setHintsShown((h) => h + 1)}
              className="text-xs font-semibold text-petrol-600 hover:underline"
            >
              + Mở gợi ý {hintsShown + 1}
            </button>
          )}
        </div>
        {hintsShown === 0 && (
          <p className="text-[11px] text-slate-500">Chỉ mở gợi ý khi bạn thực sự cần hướng dẫn thêm.</p>
        )}
        {lab.hints.slice(0, hintsShown).map((h, i) => (
          <div key={i} className="rounded-md bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 dark:bg-amber-950/30 dark:border-amber-800/50 dark:text-amber-200">
            {h}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setMentorOpen(true)}
          className="btn-secondary w-full py-1.5 text-[11px] mt-1"
        >
          <Sparkles className="h-3.5 w-3.5 text-petrol-600" /> Hỏi Cố vấn chặng này
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* 1-ROW SLIM HEADER BAR */}
      <div className="card-surface px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link href="/labs" className="text-slate-500 hover:text-petrol-600 shrink-0" title="Về danh sách Lab">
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
          <button
            type="button"
            onClick={() => setMentorOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-petrol-300 bg-petrol-50 px-2.5 py-1.5 text-[11px] font-semibold text-petrol-800 hover:bg-petrol-100 dark:border-petrol-700 dark:bg-petrol-950/40 dark:text-petrol-300"
          >
            <Sparkles className="h-3.5 w-3.5" /> Cố vấn chặng này
          </button>

          {scenario?.workedExample && (
            <button
              type="button"
              onClick={() => setShowWorkedExample(true)}
              className="btn-secondary py-1.5 px-2.5 text-[11px]"
            >
              <PlayCircle className="h-3.5 w-3.5 text-petrol-600" />
              Ví dụ mẫu
            </button>
          )}

          <button
            type="button"
            onClick={() => setAllInOneMode((v) => !v)}
            title="Chuyển giữa chế độ từng chặng (dễ theo dõi) và xem toàn bộ"
            className={cn(
              'hidden sm:inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition',
              allInOneMode
                ? 'border-navy-900 bg-navy-900 text-white dark:border-slate-500'
                : 'border-[#dce2ea] bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0c1726] dark:text-slate-300'
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {allInOneMode ? 'Đang xem tất cả' : 'Xem tất cả'}
          </button>

          {grade ? (
            <span className={cn('status-pill font-mono', grade.passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800')}>
              {grade.score}/100 {grade.passed ? 'PASS' : 'CHƯA ĐẠT'}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-500 hidden md:inline">
              Lượt: {attempts}{initialBestScore !== null ? ` · Cao nhất ${initialBestScore}%` : ''}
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

      {/* 4-STEP GUIDED MISSION STEPPER (#1) */}
      {!allInOneMode && (
        <div className="card-surface p-2 grid grid-cols-2 lg:grid-cols-4 gap-2">
          {MISSION_STEPS.map((ms) => {
            const Icon = ms.icon;
            const active = step === ms.id;
            const done =
              (ms.id === 1 && step > 1) ||
              (ms.id === 2 && step > 2) ||
              (ms.id === 3 && filledCount === lab.fields.length) ||
              (ms.id === 4 && Boolean(grade?.passed));
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => setStep(ms.id)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition border',
                  active
                    ? 'border-petrol-600 bg-petrol-50/80 dark:bg-petrol-950/40 dark:border-petrol-500'
                    : done
                      ? 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-transparent hover:bg-slate-50 dark:hover:bg-[#112035]'
                )}
              >
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold',
                    active
                      ? 'bg-petrol-600 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  )}
                >
                  {done && !active ? <CheckCircle2 className="h-4 w-4" /> : ms.id}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-navy-900 dark:text-white flex items-center gap-1 truncate">
                    <Icon className="h-3 w-3 shrink-0 hidden sm:inline text-petrol-600" />
                    <span className="truncate">{ms.label}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {ms.id === 3 ? `Đã điền ${filledCount}/${lab.fields.length} ô` : ms.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ======================================================
          STEP 1: HỒ SƠ & NHIỆM VỤ (Ops Inbox + Clear Brief)
      ====================================================== */}
      {showStep1 && (
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-4">
            <OpsInboxPanel
              from={emailData?.from || 'ops-director@logimaster3pl.vn (Ops Control Tower)'}
              subject={emailData?.subject || `[JOB BRIEF] ${lab.code}: ${lab.titleVi}`}
              body={emailData?.body || lab.summaryVi}
              attachments={dossierFiles}
              readAttachmentIds={readAttachmentIds}
              onOpenAttachment={handleOpenAttachment}
              replyOptions={buildLabReplyOptions(lab.code)}
            />

            <div className="card-surface p-4 space-y-2">
              <div className="text-xs font-bold text-navy-900 dark:text-white">Mục tiêu bạn cần hoàn thành:</div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                {lab.objectives.map((o) => (
                  <li key={o} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-petrol-600 shrink-0 mt-0.5" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {/* Readable Key-Value Shipment Brief (No 8-col truncated strip!) */}
            {tel && (
              <div className="card-surface overflow-hidden">
                <div className="bg-[#0a1628] text-white px-4 py-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-petrol-300">Tóm tắt Lô hàng</div>
                  <div className="font-mono text-sm font-bold">{tel.shipmentId}</div>
                </div>
                <div className="p-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Xuất phát → Đích</div>
                    <div className="font-semibold text-navy-900 dark:text-white">{tel.origin} → {tel.destination}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Incoterms</div>
                    <div className="font-mono font-semibold text-navy-900 dark:text-white">{tel.incoterms}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Hàng hóa</div>
                    <div className="font-medium text-navy-900 dark:text-white">{tel.commodity}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Trọng lượng / CBM</div>
                    <div className="font-mono font-medium text-navy-900 dark:text-white">{tel.grossWeight} · {tel.cbm}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Container / Phương tiện</div>
                    <div className="font-mono font-semibold text-petrol-700 dark:text-petrol-300">{tel.container}</div>
                  </div>
                  <div>
                    <div className="font-mono text-[9px] uppercase text-slate-400">Mốc hạn chót</div>
                    <div className="font-medium text-amber-700 dark:text-amber-300">{tel.deadlines}</div>
                  </div>
                </div>
              </div>
            )}

            {lab.relatedLessonSlug && (
              <div className="card-surface p-4 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <div className="font-bold text-navy-900 dark:text-white">Cần ôn lại kiến thức nền?</div>
                  <div className="text-slate-500">Yêu cầu: {lab.prerequisitesVi}</div>
                </div>
                <Link
                  href={`/lessons/${lab.relatedLessonSlug}?returnTo=${encodeURIComponent(`/labs/${lab.slug}`)}`}
                  className="btn-secondary py-1.5 px-2.5 text-xs shrink-0"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Mở bài học
                </Link>
              </div>
            )}

            {!allInOneMode && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="btn-primary w-full py-3 text-sm"
              >
                Tiếp theo: Xem Bản đồ Thực tế (Kho · Xe · Cảng · Tàu)
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ======================================================
          STEP 2: BẢN ĐỒ HIỆN TRƯỜNG THỰC TẾ (#2 + #4)
      ====================================================== */}
      {showStep2 && scenario && simState && (
        <div className="space-y-4">
          <SimulationVisualStage
            scenario={scenario}
            state={simState}
            onStateChange={handleSimStateChange}
            returnPath={`/labs/${lab.slug}`}
            onJumpToSection={handleJumpToSection}
            hideInlineIncidentPanel
          />

          {!allInOneMode && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
                <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Hồ sơ
              </button>
              <button type="button" onClick={() => setStep(3)} className="btn-primary py-2.5 px-5 text-sm">
                Bắt đầu Thực hành Nghiệp vụ ({lab.fields.length} ô)
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================
          STEP 3: THỰC HÀNH NGHIỆP VỤ (Map ↔ Document Workbench!)
      ====================================================== */}
      {showStep3 && (
        <div className="space-y-4">
          {/* Synchronized Compact Cargo Strip */}
          {scenario && simState && (
            <LogisticsWorldMap
              scenario={scenario}
              state={simState}
              onStateChange={handleSimStateChange}
              returnPath={`/labs/${lab.slug}`}
              compact
              activeSection={activeSection}
              completedSections={completedSections}
              onJumpToSection={handleJumpToSection}
            />
          )}

          {/* Enterprise 3PL Control Tower (Synced cleanly with alert badge!) */}
          {lab.labType === 'ENTERPRISE_CAPSTONE' && (
            <div className="space-y-2">
              {capstoneAlerts > 0 && (
                <div className="rounded-md border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:bg-rose-950/35 dark:text-rose-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  Control Tower đang có {capstoneAlerts} cảnh báo liên phòng ban — xem thanh vàng bên dưới để xử lý!
                </div>
              )}
              <EnterpriseControlTower
                state={capstoneState}
                onChange={handleCapstoneChange}
                onAlertsChange={setCapstoneAlerts}
              />
            </div>
          )}

          <div className="grid xl:grid-cols-12 gap-4 items-start">
            {/* MAIN WORKSPACE */}
            <div className="xl:col-span-8 space-y-3.5">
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
                            isCold ? 'border-sky-400 bg-sky-50/70 dark:bg-sky-950/30' : 'border-petrol-400 bg-petrol-50/40 dark:bg-petrol-950/25'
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

              {/* Section Tabs + Document Workbench Toggle */}
              <div className="card-surface overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce2ea] bg-[#eff2f5] px-3 py-2 dark:border-slate-800 dark:bg-[#0f1d30]">
                  <div className="flex flex-wrap gap-1">
                    {sections.map((sec) => {
                      const isDone = completedSections.includes(sec);
                      const hasErr = grade && lab.fields.filter((f) => (f.section || 'General') === sec).some((f) => fieldResultMap.get(f.key)?.status !== 'correct');
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setActiveSection(sec)}
                          className={cn(
                            'rounded-md px-3 py-1.5 text-xs font-semibold transition flex items-center gap-1.5',
                            activeSection === sec
                              ? 'bg-white text-petrol-700 shadow-xs border border-[#cbd5e1] dark:bg-[#0c1726] dark:text-petrol-300 dark:border-slate-700'
                              : 'text-slate-600 hover:text-navy-900 dark:text-slate-300'
                          )}
                        >
                          <span>{sec}</span>
                          {hasErr ? (
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                          ) : isDone ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <div className="inline-flex rounded border border-[#cbd5e1] overflow-hidden text-[10px] font-semibold dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setInputMode('DOC')}
                      className={cn('px-2 py-1 flex items-center gap-1', inputMode === 'DOC' ? 'bg-[#0a1628] text-petrol-300' : 'bg-white text-slate-600 dark:bg-[#0c1726] dark:text-slate-300')}
                    >
                      <FileText className="h-3 w-3" /> Chứng từ thật
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('FORM')}
                      className={cn('px-2 py-1', inputMode === 'FORM' ? 'bg-[#0a1628] text-petrol-300' : 'bg-white text-slate-600 dark:bg-[#0c1726] dark:text-slate-300')}
                    >
                      Biểu mẫu gọn
                    </button>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {inputMode === 'DOC' ? (
                    <DocumentWorkbench
                      labType={lab.labType}
                      labCode={lab.code}
                      fields={lab.fields}
                      activeSection={activeSection}
                      answers={answers}
                      onChange={(k, v) => setAnswers((p) => ({ ...p, [k]: v }))}
                      optionChoices={OPTION_CHOICES}
                      fieldHelps={scenario?.fieldHelps}
                      grade={grade}
                    />
                  ) : (
                    <div className="space-y-3">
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
                                      className="text-petrol-600 hover:text-petrol-700"
                                    >
                                      <HelpCircle className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </label>
                                <span className="font-mono text-[10px] font-semibold text-slate-500">{f.weight}đ</span>
                              </div>
                              {help && showHelp && (
                                <div className="panel-inset p-3 text-[11px] space-y-1 text-slate-700 dark:text-slate-200">
                                  <div><strong>Mục đích:</strong> {help.purpose}</div>
                                  <div className="text-amber-800 dark:text-amber-300"><strong>Lỗi thường gặp:</strong> {help.commonMistake}</div>
                                  <div className="text-petrol-700 dark:text-petrol-300"><strong>Chứng từ:</strong> {help.linkedDoc}</div>
                                </div>
                              )}
                              {choices ? (
                                <select
                                  value={answers[f.key] || ''}
                                  onChange={(e) => setAnswers((p) => ({ ...p, [f.key]: e.target.value }))}
                                  className="input-field"
                                >
                                  <option value="">-- Chọn đáp án nghiệp vụ --</option>
                                  {choices.map((c) => <option key={c} value={c}>{c}</option>)}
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
                                <div className={cn('flex items-start gap-2 text-xs font-medium', res.status === 'correct' ? 'text-emerald-700' : 'text-rose-700')}>
                                  {res.status === 'correct' ? <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                                  <span>{res.messageVi}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}

                  {/* Section Step Navigation */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[11px] font-mono text-slate-500">
                      Tiến độ toàn bài: <strong className="text-navy-900 dark:text-white">{filledCount}/{lab.fields.length}</strong> ô
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSecIdx > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveSection(sections[activeSecIdx - 1])}
                          className="btn-secondary text-xs py-1.5"
                        >
                          ← Mục trước
                        </button>
                      )}
                      {activeSecIdx < sections.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setActiveSection(sections[activeSecIdx + 1])}
                          className="btn-primary text-xs py-1.5"
                        >
                          Mục kế: {sections[activeSecIdx + 1]} →
                        </button>
                      ) : !allInOneMode ? (
                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="btn-primary text-xs py-1.5"
                        >
                          Chuyển sang Sự cố &amp; Chấm điểm →
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CLEAN REFERENCE RAIL */}
            <aside className="xl:col-span-4 space-y-3 xl:sticky xl:top-20">
              {renderReferencePanel()}
            </aside>
          </div>
        </div>
      )}

      {/* ======================================================
          STEP 4: XỬ LÝ SỰ CỐ & CHẤM ĐIỂM TỔNG KẾT
      ====================================================== */}
      {showStep4 && (
        <div className="space-y-4">
          {/* Unified Incident Challenge (No spoilers on unselected buttons!) */}
          {scenario && simState && scenario.incidents.length > 0 && (
            <div className="card-surface overflow-hidden border-2 border-amber-300 dark:border-amber-800/70">
              <div className="bg-amber-50 dark:bg-amber-950/35 px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 dark:border-amber-800/60">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                  <Zap className="h-4 w-4 text-amber-600" />
                  <span>Tình huống Phát sinh Thực tế (Tùy chọn nâng cao trước khi nộp bài)</span>
                </div>
                {!activeIncident && (
                  <button
                    type="button"
                    onClick={() => handleSimStateChange(triggerManualIncident(scenario, simState))}
                    className="btn-secondary py-1 px-2.5 text-[11px] border-amber-400 text-amber-900 dark:text-amber-200"
                  >
                    <Zap className="h-3 w-3 text-amber-600" /> {lastResolvedInfo ? 'Thử lại sự cố' : 'Kích hoạt sự cố ngay'}
                  </button>
                )}
              </div>

              {activeIncident ? (
                <div className="p-4 space-y-3 text-xs">
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase text-rose-600">
                      Cảnh báo {activeIncident.severity}
                    </div>
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white mt-0.5">{activeIncident.titleVi}</h3>
                    <p className="text-slate-700 dark:text-slate-200 mt-1">{activeIncident.causeVi}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {activeIncident.evidence.map((ev) => (
                        <span key={ev.label} className="status-pill bg-white border-rose-300 text-rose-900 font-mono text-[10px] dark:bg-[#0c1726] dark:text-rose-200">
                          {ev.label}: {ev.value}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {activeIncident.options.map((opt, idx) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const res = resolveIncidentDecision(scenario, simState, activeIncident.id, opt.id);
                          handleSimStateChange(res.state);
                        }}
                        className="rounded-lg border border-slate-300 bg-white p-3.5 text-left hover:border-petrol-600 hover:bg-petrol-50/40 transition dark:border-slate-700 dark:bg-[#0c1726]"
                      >
                        <div className="font-mono text-[10px] font-bold text-slate-400 mb-1">
                          Phương án {String.fromCharCode(65 + idx)}
                        </div>
                        <div className="font-semibold text-navy-900 dark:text-white leading-snug">{opt.labelVi}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : lastResolvedInfo ? (
                <div className="p-4 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-navy-900 dark:text-white">
                      Hệ quả phương án bạn vừa chọn:
                    </span>
                    <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                      <span className={cn('status-pill', lastResolvedInfo.opt.costDeltaUsd > 0 ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-emerald-50 border-emerald-300 text-emerald-800')}>
                        Chi phí: {lastResolvedInfo.opt.costDeltaUsd >= 0 ? '+' : ''}${lastResolvedInfo.opt.costDeltaUsd}
                      </span>
                      <span className="status-pill bg-slate-100 border-slate-300 text-slate-700">
                        ETA: {lastResolvedInfo.opt.etaDeltaDays >= 0 ? '+' : ''}{lastResolvedInfo.opt.etaDeltaDays}d
                      </span>
                      <span className={cn('status-pill', lastResolvedInfo.opt.lcCompliance === 'PASS' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800')}>
                        L/C: {lastResolvedInfo.opt.lcCompliance}
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{lastResolvedInfo.opt.consequenceVi}</p>
                </div>
              ) : (
                <div className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                  Nhấn <strong>&ldquo;Kích hoạt sự cố ngay&rdquo;</strong> để thử sức xử lý một biến cố bất ngờ trước khi nộp bài, hoặc chuyển thẳng xuống nút Chấm điểm bên dưới.
                </div>
              )}
            </div>
          )}

          {/* Grading Action Card */}
          <div className="card-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-navy-900 dark:text-white">
                  Kiểm tra &amp; Chấm điểm Nghiệp vụ
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Đã hoàn thành <strong>{filledCount}/{lab.fields.length}</strong> trường dữ liệu · Điểm đạt yêu cầu: {lab.passScore}/100 · Thưởng +{lab.xpReward} XP.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!allInOneMode && (
                  <button type="button" onClick={() => setStep(3)} className="btn-secondary text-xs">
                    ← Sửa lại bài làm
                  </button>
                )}
                <button type="button" onClick={handleReset} className="btn-secondary text-xs">
                  <RotateCcw className="h-3.5 w-3.5" /> Làm lại
                </button>
                <button type="button" onClick={handleCheck} disabled={checking} className="btn-primary text-xs px-5">
                  <Send className="h-3.5 w-3.5" />
                  {checking ? 'Đang chấm điểm...' : 'Nộp bài & Chấm điểm'}
                </button>
              </div>
            </div>

            {errorMsg && <div className="rounded-md bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">{errorMsg}</div>}
            {xpMsg && <div className="rounded-md bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800">{xpMsg}</div>}
          </div>

          {/* State-Diff Diagnostics Report */}
          {grade && (
            <div className={cn('card-surface p-5 border-l-4 space-y-3', grade.passed ? 'border-l-emerald-500' : 'border-l-rose-500')}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                    Báo cáo Chấm điểm &amp; Phát hiện Sai lệch (State-Diff Diagnostics)
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{grade.summaryVi}</p>
                </div>
                <div className="flex items-center gap-3">
                  {modelSolution && (
                    <button type="button" onClick={() => setShowSolution((v) => !v)} className="btn-secondary text-xs py-1">
                      <Eye className="h-3.5 w-3.5" /> {showSolution ? 'Ẩn lời giải' : 'Xem lời giải chuẩn'}
                    </button>
                  )}
                  <span className={cn('font-mono text-2xl font-extrabold tabular-nums', grade.passed ? 'text-emerald-600' : 'text-rose-600')}>
                    {grade.score}/100
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-[#eff2f5] dark:bg-[#112035]">
                    <tr>
                      <th className="p-2">Trường dữ liệu</th>
                      <th className="p-2">Bạn nhập</th>
                      <th className="p-2">Chuẩn</th>
                      <th className="p-2">Trạng thái</th>
                      <th className="p-2">Giải thích</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {grade.fieldResults.map((r) => (
                      <tr key={r.key}>
                        <td className="p-2 font-semibold">{r.labelVi}</td>
                        <td className="p-2 font-mono">{r.userValue}</td>
                        <td className="p-2 font-mono text-petrol-700 dark:text-petrol-300">
                          {showSolution || r.status === 'correct' ? r.expectedValue : '••••'}
                        </td>
                        <td className="p-2 whitespace-nowrap">
                          <span className={cn('status-pill', r.status === 'correct' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : r.status === 'missing' ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-rose-50 border-rose-300 text-rose-800')}>
                            {r.status === 'correct' ? 'Đúng' : r.status === 'missing' ? 'Thiếu' : 'Sai lệch'}
                          </span>
                        </td>
                        <td className="p-2 text-slate-600 dark:text-slate-300">{r.messageVi}</td>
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
      )}

      {/* Contextual Mentor Sidekick Drawer (#6) */}
      <StepMentorDrawer
        open={mentorOpen}
        onClose={() => setMentorOpen(false)}
        title={lab.titleVi}
        domain={lab.domain}
        activeSection={activeSection}
        activeNode={activeNodeForMentor}
        scenario={scenario}
        relatedLessonSlug={lab.relatedLessonSlug}
        returnPath={`/labs/${lab.slug}`}
      />

      {/* Authentic Interactive Dossier Viewer Modal */}
      <AttachmentViewerModal
        attachments={dossierFiles}
        activeId={openAttachmentId}
        readIds={readAttachmentIds}
        onSelect={handleOpenAttachment}
        onClose={() => setOpenAttachmentId(null)}
      />

      {/* Worked Example Modal (Independent Non-Spoiler Shipment) */}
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

import type {
  SimulationScenario,
  SimulationState,
  ProcessNodeDef,
  EventLogEntry,
  IncidentTrigger,
  BranchOption,
} from './simulation-types';
import type {
  Competency8D,
  LessonProgressItem,
  LabSubmissionItem,
  CaseAttemptItem,
  ExamAttemptItem,
  SimulationSessionItem,
} from './types';
import { LAB_BY_ID, CASE_BY_ID } from './curriculum';
import { safeJsonParse } from './utils';

function formatClock(): string {
  return new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function getVisibleOrderedNodes(
  scenario: SimulationScenario,
  activeBranchTag: string | null
): ProcessNodeDef[] {
  return scenario.nodes
    .filter((n) => !n.branchTag || n.branchTag === activeBranchTag)
    .sort((a, b) => a.stepNumber - b.stepNumber || a.x - b.x);
}

export function createInitialSimulationState(scenario: SimulationScenario): SimulationState {
  const firstNode = getVisibleOrderedNodes(scenario, null)[0] ?? scenario.nodes[0];
  const initLog: EventLogEntry[] = [
    {
      id: `evt_init_${Date.now()}`,
      timestamp: formatClock(),
      party: 'Control Tower',
      action: `Khởi tạo kịch bản ${scenario.code}`,
      result: `${scenario.telemetry.shipmentId} · ${scenario.telemetry.origin} → ${scenario.telemetry.destination}`,
      status: 'INFO',
    },
  ];
  if (firstNode) {
    initLog.unshift({
      id: `evt_n0_${Date.now()}`,
      timestamp: formatClock(),
      party: firstNode.responsibleParty,
      action: `Bước ${firstNode.stepNumber}: ${firstNode.titleVi}`,
      result: firstNode.shipmentStatusText,
      status: 'INFO',
    });
  }

  return {
    scenarioId: scenario.id,
    currentNodeId: firstNode?.id || '',
    completedNodeIds: [],
    activeIncidentId: null,
    activeBranchTag: null,
    resolvedDecisions: {},
    metrics: {
      totalCostUsd: scenario.telemetry.baseCostUsd,
      costDeltaUsd: 0,
      etdDeltaDays: 0,
      etaDeltaDays: 0,
      transshipment: scenario.telemetry.transshipmentDefault || 'Direct',
      lcCompliance: scenario.initialLcCompliance || 'PASS',
      customerSatisfaction: 92,
      riskLevel: scenario.initialRiskLevel || 'LOW',
    },
    eventLog: initLog,
    updatedAt: new Date().toISOString(),
  };
}

export function hydrateSimulationState(
  scenario: SimulationScenario,
  saved?: SimulationSessionItem | null
): SimulationState {
  if (!saved) return createInitialSimulationState(scenario);
  const base = createInitialSimulationState(scenario);
  const resolvedDecisions = saved.resolvedDecisions || {};
  const hydratedMetrics = safeJsonParse(saved.metricsJson, base.metrics);
  const metrics =
    Object.keys(resolvedDecisions).length === 0 && (scenario.initialRiskLevel || scenario.initialLcCompliance)
      ? {
          ...hydratedMetrics,
          riskLevel: scenario.initialRiskLevel || hydratedMetrics.riskLevel,
          lcCompliance: scenario.initialLcCompliance || hydratedMetrics.lcCompliance,
        }
      : hydratedMetrics;
  return {
    scenarioId: scenario.id,
    currentNodeId: saved.currentNodeId || base.currentNodeId,
    completedNodeIds: Array.isArray(saved.completedNodeIds) ? saved.completedNodeIds : [],
    activeIncidentId: saved.activeIncidentId || null,
    activeBranchTag: saved.activeBranchTag || null,
    resolvedDecisions,
    metrics,
    eventLog: safeJsonParse(saved.eventLogJson, base.eventLog),
    updatedAt: saved.updatedAt || base.updatedAt,
  };
}

export function serializeSimulationState(
  uid: string,
  scenario: SimulationScenario,
  state: SimulationState,
  capstoneState?: Record<string, unknown> | null
): SimulationSessionItem {
  return {
    id: `sim_${uid}_${scenario.id}`,
    userId: uid,
    scenarioId: scenario.id,
    scenarioType: scenario.type,
    currentNodeId: state.currentNodeId,
    completedNodeIds: state.completedNodeIds,
    activeIncidentId: state.activeIncidentId,
    activeBranchTag: state.activeBranchTag,
    resolvedDecisions: state.resolvedDecisions,
    metricsJson: JSON.stringify(state.metrics),
    eventLogJson: JSON.stringify(state.eventLog.slice(0, 40)),
    capstoneStateJson: capstoneState ? JSON.stringify(capstoneState) : null,
    updatedAt: new Date().toISOString(),
  };
}

export function advanceSimulationStep(
  scenario: SimulationScenario,
  state: SimulationState
): { state: SimulationState; finished: boolean; hitIncident: IncidentTrigger | null } {
  if (state.activeIncidentId) {
    const inc = scenario.incidents.find((i) => i.id === state.activeIncidentId) || null;
    return { state, finished: false, hitIncident: inc };
  }

  const ordered = getVisibleOrderedNodes(scenario, state.activeBranchTag);
  const idx = ordered.findIndex((n) => n.id === state.currentNodeId);
  const currentNode = idx >= 0 ? ordered[idx] : ordered[0];
  if (!currentNode) return { state, finished: true, hitIncident: null };

  // Check if current node has an unresolved incident trigger
  const pendingIncident = scenario.incidents.find(
    (inc) => inc.atNodeId === currentNode.id && !state.resolvedDecisions[inc.id]
  );
  if (pendingIncident) {
    const nextLog: EventLogEntry = {
      id: `evt_inc_${Date.now()}`,
      timestamp: formatClock(),
      party: 'Exception Alert',
      action: `CẢNH BÁO: ${pendingIncident.titleVi}`,
      result: 'Tạm dừng mô phỏng — chờ bạn ra quyết định xử lý.',
      status: 'ALERT',
    };
    return {
      finished: false,
      hitIncident: pendingIncident,
      state: {
        ...state,
        activeIncidentId: pendingIncident.id,
        eventLog: [nextLog, ...state.eventLog].slice(0, 40),
        updatedAt: new Date().toISOString(),
      },
    };
  }

  const completed = state.completedNodeIds.includes(currentNode.id)
    ? state.completedNodeIds
    : [...state.completedNodeIds, currentNode.id];

  const nextNode = idx + 1 < ordered.length ? ordered[idx + 1] : null;
  if (!nextNode) {
    const finishLog: EventLogEntry = {
      id: `evt_done_${Date.now()}`,
      timestamp: formatClock(),
      party: currentNode.responsibleParty,
      action: `Hoàn tất công đoạn cuối: ${currentNode.titleVi}`,
      result: 'Toàn bộ quy trình đã hoàn thành.',
      status: 'DONE',
    };
    return {
      finished: true,
      hitIncident: null,
      state: {
        ...state,
        completedNodeIds: completed,
        eventLog: [finishLog, ...state.eventLog].slice(0, 40),
        updatedAt: new Date().toISOString(),
      },
    };
  }

  // Check if moving INTO next node triggers an incident immediately
  const nextIncident = scenario.incidents.find(
    (inc) => inc.atNodeId === nextNode.id && !state.resolvedDecisions[inc.id]
  );

  const stepLog: EventLogEntry = {
    id: `evt_step_${Date.now()}`,
    timestamp: formatClock(),
    party: nextNode.responsibleParty,
    action: `Bước ${nextNode.stepNumber}: ${nextNode.titleVi}`,
    result: nextNode.shipmentStatusText,
    status: nextIncident ? 'ALERT' : 'DONE',
  };

  return {
    finished: false,
    hitIncident: nextIncident || null,
    state: {
      ...state,
      currentNodeId: nextNode.id,
      completedNodeIds: completed,
      activeIncidentId: nextIncident?.id || null,
      eventLog: [stepLog, ...state.eventLog].slice(0, 40),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function previousSimulationStep(
  scenario: SimulationScenario,
  state: SimulationState
): SimulationState {
  const ordered = getVisibleOrderedNodes(scenario, state.activeBranchTag);
  const idx = ordered.findIndex((n) => n.id === state.currentNodeId);
  if (idx <= 0) return state;
  const prevNode = ordered[idx - 1];
  return {
    ...state,
    currentNodeId: prevNode.id,
    activeIncidentId: null,
    completedNodeIds: state.completedNodeIds.filter((id) => id !== prevNode.id && id !== state.currentNodeId),
    eventLog: [
      {
        id: `evt_prev_${Date.now()}`,
        timestamp: formatClock(),
        party: 'Control Tower',
        action: `Quay lại Bước ${prevNode.stepNumber}`,
        result: prevNode.titleVi,
        status: 'INFO' as const,
      },
      ...state.eventLog,
    ].slice(0, 40),
    updatedAt: new Date().toISOString(),
  };
}

export function jumpToSimulationNode(
  scenario: SimulationScenario,
  state: SimulationState,
  nodeId: string
): SimulationState {
  const ordered = getVisibleOrderedNodes(scenario, state.activeBranchTag);
  const idx = ordered.findIndex((n) => n.id === nodeId);
  if (idx < 0) return state;
  const target = ordered[idx];
  const completedBefore = ordered.slice(0, idx).map((n) => n.id);
  return {
    ...state,
    currentNodeId: target.id,
    completedNodeIds: completedBefore,
    activeIncidentId: null,
    eventLog: [
      {
        id: `evt_jmp_${Date.now()}`,
        timestamp: formatClock(),
        party: target.responsibleParty,
        action: `Chuyển tới Bước ${target.stepNumber}: ${target.titleVi}`,
        result: target.shipmentStatusText,
        status: 'INFO' as const,
      },
      ...state.eventLog,
    ].slice(0, 40),
    updatedAt: new Date().toISOString(),
  };
}

export function triggerManualIncident(
  scenario: SimulationScenario,
  state: SimulationState,
  incidentId?: string
): SimulationState {
  const inc =
    (incidentId && scenario.incidents.find((i) => i.id === incidentId)) ||
    scenario.incidents.find((i) => !state.resolvedDecisions[i.id]) ||
    scenario.incidents[0];
  if (!inc) return state;
  return {
    ...state,
    currentNodeId: inc.atNodeId,
    activeIncidentId: inc.id,
    eventLog: [
      {
        id: `evt_trig_${Date.now()}`,
        timestamp: formatClock(),
        party: 'Incident Injector',
        action: `SỰ CỐ: ${inc.titleVi}`,
        result: 'Chờ quyết định xử lý để cập nhật luồng nghiệp vụ.',
        status: 'ALERT' as const,
      },
      ...state.eventLog,
    ].slice(0, 40),
    updatedAt: new Date().toISOString(),
  };
}

export function resolveIncidentDecision(
  scenario: SimulationScenario,
  state: SimulationState,
  incidentId: string,
  optionId: string
): { state: SimulationState; option: BranchOption | null } {
  const incident = scenario.incidents.find((i) => i.id === incidentId);
  const option = incident?.options.find((o) => o.id === optionId) || null;
  if (!incident || !option) return { state, option: null };

  // Recompute total deltas from all resolved decisions (idempotent when changing decision!)
  const nextDecisions = { ...state.resolvedDecisions, [incidentId]: optionId };
  let costDelta = 0;
  let etdDelta = 0;
  let etaDelta = 0;
  let sat = 92;
  let lcCompliance: 'PASS' | 'AT_RISK' | 'VIOLATED' = 'PASS';
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  let transshipment = scenario.telemetry.transshipmentDefault || 'Direct';

  for (const [incId, optId] of Object.entries(nextDecisions)) {
    const ic = scenario.incidents.find((x) => x.id === incId);
    const op = ic?.options.find((x) => x.id === optId);
    if (!op) continue;
    costDelta += op.costDeltaUsd;
    etdDelta += op.etdDeltaDays;
    etaDelta += op.etaDeltaDays;
    sat = Math.max(10, Math.min(100, sat + op.customerSatisfactionDelta));
    if (op.lcCompliance === 'VIOLATED') lcCompliance = 'VIOLATED';
    else if (op.lcCompliance === 'AT_RISK' && lcCompliance !== 'VIOLATED') lcCompliance = 'AT_RISK';
    riskLevel = op.riskLevel;
    if (op.transshipmentAdded) transshipment = op.transshipmentAdded;
  }

  const nextLog: EventLogEntry = {
    id: `evt_dec_${Date.now()}`,
    timestamp: formatClock(),
    party: 'Decision Maker',
    action: `Chọn: ${option.labelVi.slice(0, 80)}${option.labelVi.length > 80 ? '...' : ''}`,
    result: `ΔChi phí: ${option.costDeltaUsd >= 0 ? '+' : ''}$${option.costDeltaUsd} | ΔETA: ${option.etaDeltaDays >= 0 ? '+' : ''}${option.etaDeltaDays}d | L/C: ${option.lcCompliance}`,
    status: option.quality === 'NEGATIVE' ? 'ERROR' : 'DECISION',
  };

  return {
    option,
    state: {
      ...state,
      activeIncidentId: null,
      activeBranchTag: option.branchTag,
      resolvedDecisions: nextDecisions,
      completedNodeIds: state.completedNodeIds.includes(incident.atNodeId)
        ? state.completedNodeIds
        : [...state.completedNodeIds, incident.atNodeId],
      metrics: {
        totalCostUsd: scenario.telemetry.baseCostUsd + costDelta,
        costDeltaUsd: costDelta,
        etdDeltaDays: etdDelta,
        etaDeltaDays: etaDelta,
        transshipment,
        lcCompliance,
        customerSatisfaction: sat,
        riskLevel,
      },
      eventLog: [nextLog, ...state.eventLog].slice(0, 40),
      updatedAt: new Date().toISOString(),
    },
  };
}

// ====================== 8-DIMENSION COMPETENCY MATRIX ======================

export function compute8DCompetency(params: {
  lessonProgress: LessonProgressItem[];
  labSubmissions: LabSubmissionItem[];
  caseAttempts: CaseAttemptItem[];
  examAttempts: ExamAttemptItem[];
  simulationSessions: SimulationSessionItem[];
  totalLessons: number;
}): Competency8D {
  const {
    lessonProgress,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
    totalLessons,
  } = params;

  const completedLessons = lessonProgress.filter((p) => p.status === 'COMPLETED').length;
  const knowledgeBase = Math.round((completedLessons / Math.max(1, totalLessons)) * 100);
  const submittedExams = examAttempts.filter((e) => e.status !== 'IN_PROGRESS');
  const avgExam = submittedExams.length
    ? Math.round(submittedExams.reduce((s, e) => s + e.scorePercent, 0) / submittedExams.length)
    : 0;

  const avgLabType = (types: string[]) => {
    const scores = labSubmissions
      .filter((s) => {
        const l = LAB_BY_ID.get(s.labId);
        return l && types.includes(l.labType);
      })
      .map((s) => s.score);
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  };

  const avgCase = caseAttempts.length
    ? Math.round(
        caseAttempts.reduce((s, c) => s + (c.instructorScore ?? c.autoScore), 0) / caseAttempts.length
      )
    : 0;

  const avgCaseDomain = (domains: string[]) => {
    const list = caseAttempts.filter((c) => {
      const cs = CASE_BY_ID.get(c.caseStudyId);
      return cs && domains.includes(cs.domain);
    });
    return list.length
      ? Math.round(list.reduce((s, c) => s + (c.instructorScore ?? c.autoScore), 0) / list.length)
      : 0;
  };

  const simActiveBonus = Math.min(20, simulationSessions.length * 4);
  const docScore = avgLabType(['DOCUMENTATION', 'CUSTOMS', 'ENTERPRISE_CAPSTONE']) || Math.min(40, knowledgeBase);
  const calcScore = avgLabType(['QUOTATION', 'AIR_OPS', 'SCM_PLANNING']) || Math.min(35, avgExam);
  const opsScore = avgLabType(['OCEAN_OPS', 'WAREHOUSE_WMS', 'TRANSPORT_TMS', 'ENTERPRISE_CAPSTONE']) || simActiveBonus;

  const commBonus = caseAttempts.filter((c) => (c.writtenAnalysis || '').trim().length >= 30).length * 15;
  const riskScores = simulationSessions
    .map((s) => safeJsonParse<{ lcCompliance?: string; riskLevel?: string }>(s.metricsJson, {}))
    .map((m) => (m.lcCompliance === 'VIOLATED' ? 35 : m.riskLevel === 'HIGH' ? 60 : m.riskLevel === 'MEDIUM' ? 78 : 95));
  const riskAvg = riskScores.length
    ? Math.round(riskScores.reduce((a, b) => a + b, 0) / riskScores.length)
    : avgCaseDomain(['Customs', 'Freight Forwarding']);

  const scmScore =
    avgLabType(['SCM_PLANNING', 'WAREHOUSE_WMS', 'ENTERPRISE_CAPSTONE']) ||
    avgCaseDomain(['Supply Chain', 'Warehouse']);

  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));

  return {
    knowledge: clamp(Math.max(knowledgeBase, avgExam ? Math.round((knowledgeBase + avgExam) / 2) : knowledgeBase)),
    documentation: clamp(docScore),
    calculation: clamp(calcScore),
    operations: clamp(Math.max(opsScore, simActiveBonus)),
    communication: clamp(Math.min(100, avgCase * 0.6 + Math.min(40, commBonus))),
    decisionMaking: clamp(avgCase || (riskAvg ? Math.round(riskAvg * 0.7) : 0)),
    riskManagement: clamp(riskAvg),
    supplyChainThinking: clamp(Math.max(scmScore, Math.round(avgExam * 0.5 + simActiveBonus))),
  };
}

export const COMPETENCY_8D_META: Array<{
  key: keyof Competency8D;
  labelVi: string;
  labelEn: string;
  tipVi: string;
  href: string;
}> = [
  { key: 'knowledge', labelVi: 'Kiến thức Nền', labelEn: 'Knowledge', tipVi: 'Hoàn thành giáo trình 10 phần & bài thi tổng hợp', href: '/courses' },
  { key: 'documentation', labelVi: 'Chứng từ XNK', labelEn: 'Documentation', tipVi: 'Luyện LAB-DOC-01 & LAB-CUS-01', href: '/labs/export-documentation-lab' },
  { key: 'calculation', labelVi: 'Tính toán Cước', labelEn: 'Calculation', tipVi: 'Thực hành CBM, Air CW, EOQ/ROP & Landed Cost', href: '/labs/freight-quotation-lab' },
  { key: 'operations', labelVi: 'Vận hành', labelEn: 'Operations', tipVi: 'Chạy mô phỏng LAB-SEA-01, WMS & TMS', href: '/labs/ocean-shipping-ops-lab' },
  { key: 'communication', labelVi: 'Giao tiếp KH', labelEn: 'Communication', tipVi: 'Viết phân tích & email trong Case Study / Roleplay AI', href: '/cases/ff-incomplete-rfq-demdet' },
  { key: 'decisionMaking', labelVi: 'Ra quyết định', labelEn: 'Decision Making', tipVi: 'Xử lý phân nhánh Blank Sailing & Split Shipment', href: '/cases/ff-blank-sailing-delay' },
  { key: 'riskManagement', labelVi: 'Quản trị Rủi ro', labelEn: 'Risk Management', tipVi: 'Kiểm soát L/C, UCP 600, VGM & mã HS', href: '/cases/ie-wrong-hs-co-rejection' },
  { key: 'supplyChainThinking', labelVi: 'Tư duy SCM', labelEn: 'Supply Chain', tipVi: 'Thực hành Enterprise 3PL Control Tower (LAB-CAP-01)', href: '/labs/enterprise-3pl-capstone-lab' },
];

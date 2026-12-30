'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Truck,
  FileText,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ArrowRight,
  Clock,
  ShieldAlert,
  MapPin,
  UserCheck,
  AlertCircle,
  Compass,
  Navigation,
} from 'lucide-react';
import type {
  SimulationScenario,
  SimulationState,
  ProcessNodeDef,
  FlowType,
  StationIconKind,
  WorldSceneType,
} from '@/lib/simulation-types';
import {
  getVisibleOrderedNodes,
  advanceSimulationStep,
  previousSimulationStep,
  jumpToSimulationNode,
} from '@/lib/simulation-engine';
import { cn } from '@/lib/utils';

// Infer realistic physical station icon from node metadata
export function resolveStationKind(
  node: ProcessNodeDef,
  worldScene?: WorldSceneType
): StationIconKind {
  if (node.stationKind) return node.stationKind;
  const hay = `${node.titleVi} ${node.department} ${node.responsibleParty} ${node.documents.join(' ')}`.toLowerCase();
  if (hay.includes('bank') || hay.includes('ngân hàng') || hay.includes('l/c') || hay.includes('p&l') || hay.includes('quyết toán') || hay.includes('thanh toán') || hay.includes('finance')) return 'bank';
  if (hay.includes('máy bay') || hay.includes('air') || hay.includes('tcs') || hay.includes('scsc') || hay.includes('flight') || hay.includes('awb')) return 'airport';
  if (hay.includes('hải quan') || hay.includes('customs') || hay.includes('vnaccs') || hay.includes('luồng') || hay.includes('dgr') || hay.includes('c/o') || hay.includes('eur.1')) return 'customs';
  if (hay.includes('vgm') || hay.includes('cân') || hay.includes('cut-off') || hay.includes('weigh') || hay.includes('cbm') || hay.includes('tally')) return 'weighbridge';
  if (hay.includes('tàu') || hay.includes('vessel') || hay.includes('on-board') || hay.includes('feeder') || hay.includes('voyage') || hay.includes('blank sailing') || hay.includes('hành trình biển')) return 'vessel';
  if (hay.includes('cảng') || hay.includes('port') || hay.includes('arrival') || hay.includes('d/o') || hay.includes('rotterdam') || hay.includes('hạ bãi')) return 'port_crane';
  if (hay.includes('xe') || hay.includes('truck') || hay.includes('kéo') || hay.includes('gps') || hay.includes('drayage') || hay.includes('tuyến')) return 'truck';
  if (hay.includes('kho') || hay.includes('wms') || hay.includes('bin') || hay.includes('fefo') || hay.includes('picking') || hay.includes('receiving') || hay.includes('put-away') || hay.includes('lưu kho') || hay.includes('tồn kho')) return 'warehouse_wms';
  if (hay.includes('nhà máy') || hay.includes('factory') || hay.includes('shipper') || hay.includes('mrp') || hay.includes('đóng') || hay.includes('sản xuất')) return 'factory';
  if (hay.includes('consignee') || hay.includes('siêu thị') || hay.includes('pod') || hay.includes('giao hàng') || hay.includes('khách nhận')) return 'consignee';
  if (worldScene === 'WAREHOUSE') return 'warehouse_wms';
  if (worldScene === 'AIR_CARGO') return 'airport';
  if (worldScene === 'TMS_FLEET') return 'truck';
  return 'office';
}

const SCENE_BG_META: Record<WorldSceneType, { label: string; corridorClass: string; badgeClass: string }> = {
  OCEAN_EXPORT: {
    label: 'Hành lang Hàng hải Quốc tế (Kho → Xe → Cảng → Hải quan → Tàu → Ngân hàng)',
    corridorClass: 'from-slate-50 via-sky-50/50 to-teal-50/40 dark:from-[#07111f] dark:via-[#08192b] dark:to-[#071e26]',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
  },
  AIR_CARGO: {
    label: 'Hành lang Hàng không (Nhà máy → Kho cân → DGR → Sân bay TCS → Freighter)',
    corridorClass: 'from-slate-50 via-indigo-50/40 to-sky-50/50 dark:from-[#07111f] dark:via-[#0c162c] dark:to-[#081a2c]',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  },
  CUSTOMS: {
    label: 'Quy trình Thông quan & Phân luồng (Hồ sơ → CIF → VNACCS → Luồng Xanh/Vàng/Đỏ → Cổng cảng)',
    corridorClass: 'from-slate-50 via-violet-50/35 to-amber-50/30 dark:from-[#07111f] dark:via-[#14122a] dark:to-[#1a1622]',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
  },
  WAREHOUSE: {
    label: 'Sơ đồ Dòng chảy Kho WMS (Dock nhập → QC/OS&D → Kệ ABC/Cold → Kiểm kê → FEFO → Xuất)',
    corridorClass: 'from-slate-50 via-teal-50/40 to-cyan-50/30 dark:from-[#07111f] dark:via-[#071f24] dark:to-[#081822]',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  },
  TMS_FLEET: {
    label: 'Mạng lưới Điều phối Đội xe (Đơn DO → Phân tải → Xuất bến → GPS → ePOD → OTIF)',
    corridorClass: 'from-slate-50 via-emerald-50/35 to-amber-50/30 dark:from-[#07111f] dark:via-[#071e1a] dark:to-[#15181c]',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  SCM_NETWORK: {
    label: 'Mạng lưới Chuỗi Cung ứng (Nhu cầu → S&OP → EOQ/ROP → MRP → NCC → Trung tâm phân phối)',
    corridorClass: 'from-slate-50 via-cyan-50/40 to-blue-50/40 dark:from-[#07111f] dark:via-[#081a24] dark:to-[#0b172b]',
    badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800',
  },
  ENTERPRISE_3PL: {
    label: 'Control Tower 3PL 8 Phòng ban (Sales → Pricing → Ops → Kho & Xe → Docs → Hải quan → Đích → P&L)',
    corridorClass: 'from-slate-50 via-petrol-50/45 to-amber-50/25 dark:from-[#07111f] dark:via-[#081e2c] dark:to-[#141720]',
    badgeClass: 'bg-petrol-100 text-petrol-800 border-petrol-200 dark:bg-petrol-950/60 dark:text-petrol-300 dark:border-petrol-800',
  },
};

// Crisp bespoke technical-editorial SVG illustrations for real-world Logistics actors
export function StationIllustration({
  kind,
  status = 'pending',
  size = 'md',
}: {
  kind: StationIconKind;
  status?: 'pending' | 'active' | 'done' | 'incident';
  size?: 'sm' | 'md';
}) {
  const accent =
    status === 'incident'
      ? '#e11d48'
      : status === 'active'
        ? '#0e7490'
        : status === 'done'
          ? '#059669'
          : '#475569';
  const soft =
    status === 'incident'
      ? '#ffe4e6'
      : status === 'active'
        ? '#cffafe'
        : status === 'done'
          ? '#d1fae5'
          : '#e2e8f0';
  const cls = size === 'sm' ? 'w-10 h-8' : 'w-16 h-12';

  switch (kind) {
    case 'factory':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <rect x="6" y="28" width="68" height="22" rx="2" fill={soft} stroke={accent} strokeWidth="2" />
          <polygon points="8,28 24,18 24,28 40,18 40,28 56,18 56,28" fill="#fff" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          <rect x="60" y="10" width="9" height="18" fill={accent} rx="1" />
          <rect x="16" y="36" width="12" height="14" fill={accent} rx="1" opacity="0.85" />
          <rect x="34" y="36" width="8" height="7" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="46" y="36" width="8" height="7" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <circle cx="64" cy="6" r="2.5" fill={accent} opacity="0.4" />
          <circle cx="69" cy="4" r="2" fill={accent} opacity="0.25" />
        </svg>
      );
    case 'truck':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <line x1="4" y1="47" x2="76" y2="47" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" opacity="0.5" />
          <rect x="6" y="16" width="42" height="24" rx="2" fill={accent} />
          <line x1="14" y1="20" x2="14" y2="36" stroke="#fff" strokeWidth="1.4" opacity="0.55" />
          <line x1="22" y1="20" x2="22" y2="36" stroke="#fff" strokeWidth="1.4" opacity="0.55" />
          <line x1="30" y1="20" x2="30" y2="36" stroke="#fff" strokeWidth="1.4" opacity="0.55" />
          <line x1="38" y1="20" x2="38" y2="36" stroke="#fff" strokeWidth="1.4" opacity="0.55" />
          <path d="M50 24 L64 24 L72 33 L72 40 L50 40 Z" fill={soft} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          <path d="M54 27 L62 27 L67 32 L54 32 Z" fill="#fff" stroke={accent} strokeWidth="1.2" />
          <circle cx="19" cy="42" r="5" fill="#0f172a" stroke="#fff" strokeWidth="1.5" />
          <circle cx="39" cy="42" r="5" fill="#0f172a" stroke="#fff" strokeWidth="1.5" />
          <circle cx="63" cy="42" r="5" fill="#0f172a" stroke="#fff" strokeWidth="1.5" />
        </svg>
      );
    case 'weighbridge':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <rect x="8" y="38" width="64" height="8" rx="2" fill={accent} />
          <rect x="20" y="18" width="32" height="18" rx="2" fill={soft} stroke={accent} strokeWidth="2" />
          <line x1="26" y1="22" x2="26" y2="32" stroke={accent} strokeWidth="1.5" />
          <line x1="36" y1="22" x2="36" y2="32" stroke={accent} strokeWidth="1.5" />
          <line x1="46" y1="22" x2="46" y2="32" stroke={accent} strokeWidth="1.5" />
          <rect x="57" y="12" width="15" height="24" rx="2" fill="#fff" stroke={accent} strokeWidth="2" />
          <rect x="60" y="16" width="9" height="6" fill={accent} rx="1" />
          <circle cx="64.5" cy="28" r="2.2" fill="#059669" />
          <path d="M12 46 L16 50 L64 50 L68 46" fill="none" stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case 'customs':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <rect x="10" y="20" width="44" height="28" rx="2" fill={soft} stroke={accent} strokeWidth="2" />
          <polygon points="6,20 32,8 58,20" fill={accent} />
          <rect x="18" y="28" width="12" height="10" rx="1" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="35" y="28" width="12" height="20" rx="1" fill={accent} opacity="0.85" />
          {/* Traffic lights: Green / Yellow / Red lane */}
          <rect x="60" y="14" width="12" height="32" rx="3" fill="#0f172a" />
          <circle cx="66" cy="21" r="3" fill="#10b981" />
          <circle cx="66" cy="30" r="3" fill="#f59e0b" />
          <circle cx="66" cy="39" r="3" fill="#ef4444" />
        </svg>
      );
    case 'port_crane':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <line x1="6" y1="48" x2="74" y2="48" stroke={accent} strokeWidth="2.5" />
          <line x1="20" y1="48" x2="26" y2="12" stroke={accent} strokeWidth="3" />
          <line x1="36" y1="48" x2="30" y2="12" stroke={accent} strokeWidth="3" />
          <line x1="12" y1="16" x2="66" y2="12" stroke={accent} strokeWidth="3" />
          <line x1="28" y1="12" x2="62" y2="12" stroke={accent} strokeWidth="1.5" />
          <line x1="56" y1="13" x2="56" y2="29" stroke={accent} strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="46" y="29" width="20" height="11" rx="1.5" fill={soft} stroke={accent} strokeWidth="2" />
          <rect x="8" y="37" width="14" height="10" rx="1" fill={accent} opacity="0.8" />
        </svg>
      );
    case 'vessel':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <path d="M6 34 L74 34 L66 46 L14 46 Z" fill={accent} />
          <rect x="14" y="26" width="12" height="8" rx="1" fill="#0d9488" stroke="#fff" strokeWidth="1" />
          <rect x="27" y="26" width="12" height="8" rx="1" fill="#d97706" stroke="#fff" strokeWidth="1" />
          <rect x="40" y="26" width="12" height="8" rx="1" fill="#2563eb" stroke="#fff" strokeWidth="1" />
          <rect x="20" y="18" width="12" height="8" rx="1" fill="#e11d48" stroke="#fff" strokeWidth="1" opacity="0.85" />
          <rect x="33" y="18" width="12" height="8" rx="1" fill={soft} stroke={accent} strokeWidth="1.2" />
          <rect x="55" y="14" width="11" height="20" rx="1" fill="#fff" stroke={accent} strokeWidth="1.8" />
          <rect x="58" y="18" width="5" height="4" fill={accent} />
          <path d="M4 49 Q12 45 20 49 T36 49 T52 49 T68 49 T78 49" fill="none" stroke="#0284c7" strokeWidth="2" />
        </svg>
      );
    case 'airport':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <line x1="6" y1="46" x2="74" y2="46" stroke={accent} strokeWidth="2" strokeDasharray="6 4" opacity="0.55" />
          <path d="M12 28 L42 22 L66 14 Q71 13 70 17 L64 21 L44 28 L48 40 L40 42 L33 30 L21 33 L18 40 L12 40 L14 32 Z" fill={accent} />
          <path d="M30 24 L20 12 L27 11 L40 22 Z" fill={soft} stroke={accent} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="54" y="34" width="14" height="10" rx="1" fill={soft} stroke={accent} strokeWidth="1.5" />
          <circle cx="58" cy="44" r="1.8" fill={accent} />
          <circle cx="64" cy="44" r="1.8" fill={accent} />
        </svg>
      );
    case 'warehouse_wms':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <path d="M8 22 L40 8 L72 22 L72 48 L8 48 Z" fill={soft} stroke={accent} strokeWidth="2" strokeLinejoin="round" />
          {/* Racks */}
          <rect x="16" y="25" width="18" height="18" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <line x1="16" y1="31" x2="34" y2="31" stroke={accent} strokeWidth="1.2" />
          <line x1="16" y1="37" x2="34" y2="37" stroke={accent} strokeWidth="1.2" />
          <rect x="18" y="26.5" width="6" height="3.5" fill={accent} />
          <rect x="26" y="32.5" width="6" height="3.5" fill="#d97706" />
          {/* Cold zone */}
          <rect x="42" y="25" width="22" height="23" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" />
          <text x="53" y="35" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#0369a1">2–6°C</text>
          <rect x="47" y="39" width="12" height="5" rx="1" fill="#0284c7" opacity="0.7" />
        </svg>
      );
    case 'bank':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <polygon points="10,20 40,7 70,20" fill={accent} />
          <rect x="12" y="20" width="56" height="4" fill={soft} stroke={accent} strokeWidth="1.5" />
          <rect x="18" y="24" width="6" height="18" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="31" y="24" width="6" height="18" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="43" y="24" width="6" height="18" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="56" y="24" width="6" height="18" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <rect x="10" y="42" width="60" height="6" rx="1" fill={accent} />
          <text x="40" y="18" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#fff">$</text>
        </svg>
      );
    case 'consignee':
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <rect x="12" y="20" width="56" height="28" rx="2" fill={soft} stroke={accent} strokeWidth="2" />
          <rect x="12" y="16" width="56" height="7" rx="1" fill={accent} />
          <rect x="22" y="31" width="14" height="17" fill="#fff" stroke={accent} strokeWidth="1.6" />
          <rect x="44" y="29" width="16" height="10" rx="1" fill="#fff" stroke={accent} strokeWidth="1.5" />
          <circle cx="62" cy="14" r="6" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
          <path d="M59 14 L61.2 16.3 L65 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 56" className={cls} aria-hidden="true">
          <rect x="14" y="12" width="52" height="36" rx="3" fill={soft} stroke={accent} strokeWidth="2" />
          <rect x="22" y="20" width="14" height="10" rx="1" fill="#fff" stroke={accent} strokeWidth="1.4" />
          <rect x="42" y="20" width="16" height="10" rx="1" fill="#fff" stroke={accent} strokeWidth="1.4" />
          <line x1="22" y1="36" x2="58" y2="36" stroke={accent} strokeWidth="2" />
          <line x1="22" y1="42" x2="44" y2="42" stroke={accent} strokeWidth="2" opacity="0.6" />
          <circle cx="60" cy="40" r="3" fill="#0e7490" />
        </svg>
      );
  }
}

export function LogisticsWorldMap({
  scenario,
  state,
  onStateChange,
  returnPath,
  compact = false,
  activeSection,
  completedSections = [],
  onJumpToSection,
}: {
  scenario: SimulationScenario;
  state: SimulationState;
  onStateChange: (next: SimulationState) => void;
  returnPath: string;
  compact?: boolean;
  activeSection?: string;
  completedSections?: string[];
  onJumpToSection?: (sectionName: string) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [layers, setLayers] = useState<Record<FlowType, boolean>>({
    PHYSICAL: true,
    INFORMATION: true,
    FINANCIAL: true,
  });
  const [showLog, setShowLog] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const orderedNodes = useMemo(
    () => getVisibleOrderedNodes(scenario, state.activeBranchTag),
    [scenario, state.activeBranchTag]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    () => state.currentNodeId || orderedNodes[0]?.id || ''
  );

  // Sync selected node when active step advances
  useEffect(() => {
    if (state.currentNodeId) {
      setSelectedNodeId(state.currentNodeId);
    }
  }, [state.currentNodeId]);

  const selectedNode = useMemo(
    () => orderedNodes.find((n) => n.id === selectedNodeId) || orderedNodes[0] || null,
    [orderedNodes, selectedNodeId]
  );

  const sceneKey: WorldSceneType = scenario.worldScene || 'OCEAN_EXPORT';
  const sceneMeta = SCENE_BG_META[sceneKey];

  const handleNext = useCallback(() => {
    const res = advanceSimulationStep(scenario, state);
    onStateChange(res.state);
    if (res.finished || res.hitIncident) {
      setPlaying(false);
    }
  }, [onStateChange, scenario, state]);

  useEffect(() => {
    if (!playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    const ms = speed === 2 ? 950 : speed === 1 ? 1850 : 3100;
    timerRef.current = setInterval(handleNext, ms);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, speed, handleNext]);

  const handleReset = () => {
    setPlaying(false);
    const first = orderedNodes[0];
    if (!first) return;
    onStateChange({
      ...state,
      currentNodeId: first.id,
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
    });
    setSelectedNodeId(first.id);
  };

  // COMPACT MODE — Sleek single-row live station strip synced with Step 3 Form!
  if (compact) {
    return (
      <div className={cn('card-surface overflow-hidden bg-gradient-to-r p-3', sceneMeta.corridorClass)}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-xs">
            <Navigation className="h-3.5 w-3.5 text-petrol-600" />
            <span className="font-bold text-navy-900 dark:text-white">
              Vị trí hiện tại của lô hàng trên chuỗi thực tế
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-slate-500">
              (Hoàn thành ô bên dưới → lô hàng tự tiến sang trạm kế)
            </span>
          </div>
          {activeSection && (
            <span className="status-pill bg-petrol-600 text-white border-petrol-700 font-mono text-[10px]">
              Đang làm: {activeSection}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-1.5 px-0.5">
          {orderedNodes.map((node, idx) => {
            const kind = resolveStationKind(node, sceneKey);
            const isSectionActive = Boolean(activeSection && node.linkedSection === activeSection);
            const isSectionDone = Boolean(node.linkedSection && completedSections.includes(node.linkedSection));
            const status: 'pending' | 'active' | 'done' | 'incident' = isSectionActive
              ? 'active'
              : isSectionDone || state.completedNodeIds.includes(node.id)
                ? 'done'
                : 'pending';

            return (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    if (node.linkedSection && onJumpToSection) {
                      onJumpToSection(node.linkedSection);
                    }
                  }}
                  title={node.titleVi}
                  className={cn(
                    'relative flex flex-col items-center rounded-lg border px-2.5 py-1.5 min-w-[96px] shrink-0 transition text-center',
                    status === 'active'
                      ? 'border-petrol-600 bg-white ring-2 ring-petrol-500/30 shadow-sm dark:bg-[#0d1f36]'
                      : status === 'done'
                        ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35'
                        : 'border-slate-200/90 bg-white/80 hover:border-petrol-400 dark:border-slate-700 dark:bg-[#0c1726]/80'
                  )}
                >
                  {isSectionActive && (
                    <span className="absolute -top-2 inline-flex items-center gap-0.5 rounded-full bg-petrol-600 px-1.5 py-0.5 font-mono text-[8px] font-bold text-white shadow">
                      ĐANG Ở ĐÂY
                    </span>
                  )}
                  {isSectionDone && !isSectionActive && (
                    <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-white text-emerald-600 dark:bg-[#0c1726]" />
                  )}
                  <StationIllustration kind={kind} status={status} size="sm" />
                  <span className="mt-1 font-mono text-[9px] font-bold text-slate-500 dark:text-slate-400">
                    B{node.stepNumber}
                  </span>
                  <span className="text-[10px] font-semibold leading-tight text-navy-900 dark:text-slate-100 line-clamp-1 max-w-[92px]">
                    {node.department}
                  </span>
                </button>
                {idx < orderedNodes.length - 1 && (
                  <div
                    className={cn(
                      'h-0.5 w-4 shrink-0 rounded-full',
                      status === 'done' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  // FULL INTERACTIVE LOGISTICS WORLD VIEW
  return (
    <div className="space-y-4">
      <div className="card-surface overflow-hidden">
        {/* Clean Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#dce2ea] bg-[#eff2f5]/90 px-4 py-2.5 dark:border-slate-800 dark:bg-[#0f1d30]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onStateChange(previousSimulationStep(scenario, state))}
              title="Trạm trước"
              className="btn-secondary px-2 py-1.5 text-xs"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Tạm dừng' : 'Chạy hành trình'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-secondary px-2.5 py-1.5 text-xs"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Trạm tiếp</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Về trạm xuất phát"
              className="btn-secondary px-2 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <select
              aria-label="Tốc độ"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 2)}
              className="rounded border border-[#cbd5e1] bg-white px-2 py-1 font-mono text-[11px] font-semibold dark:border-slate-700 dark:bg-[#112035]"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'PHYSICAL', icon: Truck, label: 'Hàng hóa', activeCls: 'border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300' },
                { key: 'INFORMATION', icon: FileText, label: 'Chứng từ', activeCls: 'border-blue-600 bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' },
                { key: 'FINANCIAL', icon: DollarSign, label: 'Dòng tiền', activeCls: 'border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
              ] as const
            ).map((fl) => {
              const Icon = fl.icon;
              const on = layers[fl.key];
              return (
                <button
                  key={fl.key}
                  type="button"
                  onClick={() => setLayers((prev) => ({ ...prev, [fl.key]: !prev[fl.key] }))}
                  className={cn(
                    'inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold transition',
                    on
                      ? fl.activeCls
                      : 'border-slate-300 bg-white/60 text-slate-400 line-through dark:border-slate-700 dark:bg-[#0c1726]'
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {fl.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowLog((v) => !v)}
              className="inline-flex items-center gap-1 rounded border border-[#dce2ea] bg-white px-2 py-1 font-mono text-[10px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0c1726] dark:text-slate-300"
            >
              <Clock className="h-3 w-3" /> Log ({state.eventLog.length})
            </button>
          </div>
        </div>

        {/* Corridor Scene Banner */}
        <div className={cn('bg-gradient-to-br p-4 sm:p-6 relative', sceneMeta.corridorClass)}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', sceneMeta.badgeClass)}>
              <Compass className="h-3.5 w-3.5" />
              {sceneMeta.label}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <MapPin className="h-3 w-3" /> Nhấn vào từng hình <strong>Kho / Xe / Cảng / Hải quan / Tàu</strong> để xem giải thích thực tế
            </span>
          </div>

          {/* Interactive Grid Corridor (Zero Horizontal Cramming, Zero Scroll Hijacking!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 relative">
            {orderedNodes.map((node, idx) => {
              const kind = resolveStationKind(node, sceneKey);
              const isInc = state.activeIncidentId
                ? scenario.incidents.some((inc) => inc.id === state.activeIncidentId && inc.atNodeId === node.id)
                : false;
              const isCurrent = node.id === state.currentNodeId;
              const isDone = state.completedNodeIds.includes(node.id);
              const isSelected = selectedNode?.id === node.id;

              const status: 'pending' | 'active' | 'done' | 'incident' = isInc
                ? 'incident'
                : isCurrent
                  ? 'active'
                  : isDone
                    ? 'done'
                    : 'pending';

              const showDim =
                !layers[node.primaryFlow] && !isCurrent && !isSelected;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={cn(
                    'group relative flex flex-col justify-between rounded-xl border-2 p-3.5 text-left transition-all bg-white dark:bg-[#0c1726]',
                    status === 'incident'
                      ? 'border-rose-500 ring-2 ring-rose-500/25'
                      : status === 'active'
                        ? 'border-petrol-600 ring-2 ring-petrol-500/25 shadow-md'
                        : status === 'done'
                          ? 'border-emerald-400/90 dark:border-emerald-600/80'
                          : 'border-[#dce2ea] hover:border-petrol-400 dark:border-slate-700',
                    isSelected && 'shadow-elevated -translate-y-0.5',
                    showDim && 'opacity-45'
                  )}
                >
                  {/* Step Badge & Status Pill */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'font-mono text-[10px] font-bold px-1.5 py-0.5 rounded text-white',
                          status === 'incident'
                            ? 'bg-rose-600'
                            : status === 'active'
                              ? 'bg-petrol-600'
                              : status === 'done'
                                ? 'bg-emerald-600'
                                : 'bg-slate-600'
                        )}
                      >
                        TRẠM {idx + 1}
                      </span>
                      <span className="font-mono text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                        {node.department}
                      </span>
                    </div>
                    {status === 'active' && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-petrol-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white animate-pulse">
                        <Truck className="h-2.5 w-2.5" /> HÀNG Ở ĐÂY
                      </span>
                    )}
                    {status === 'incident' && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white animate-pulse">
                        <AlertTriangle className="h-2.5 w-2.5" /> SỰ CỐ
                      </span>
                    )}
                    {status === 'done' && !isCurrent && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    )}
                  </div>

                  {/* Real-world SVG Illustration Centerpiece */}
                  <div className="flex items-center gap-3">
                    <div className="shrink-0 rounded-lg bg-slate-50 p-1.5 border border-slate-100 group-hover:scale-105 transition-transform dark:bg-[#112035] dark:border-slate-800">
                      <StationIllustration kind={kind} status={status} size="md" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-snug text-navy-900 dark:text-white line-clamp-2">
                        {node.titleVi}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5 shrink-0" /> {node.durationHint}
                      </div>
                    </div>
                  </div>

                  {/* Floating Document / Cost Flow Chips */}
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-1">
                    {layers.INFORMATION && node.documents[0] ? (
                      <span className="inline-flex items-center gap-1 rounded bg-blue-50 border border-blue-200 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-blue-700 truncate max-w-[160px] dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300">
                        <FileText className="h-2.5 w-2.5 shrink-0" />
                        {node.documents[0]}
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-400">—</span>
                    )}

                    {layers.FINANCIAL && node.costImpactUsd > 0 && (
                      <span className="inline-flex items-center rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300">
                        ${node.costImpactUsd.toLocaleString()}
                      </span>
                    )}
                    {node.linkedSection && onJumpToSection && (
                      <span className="text-[9px] font-semibold text-petrol-700 dark:text-petrol-300">
                        Có bài tập →
                      </span>
                    )}
                  </div>

                  {/* Flow connector arrow on desktop */}
                  {idx < orderedNodes.length - 1 && (idx + 1) % 4 !== 0 && (
                    <span className="hidden xl:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 h-5 w-5 items-center justify-center rounded-full bg-white border border-slate-300 text-slate-400 shadow-xs dark:bg-[#0c1726] dark:border-slate-700">
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collapsible Log Drawer */}
        {showLog && (
          <div className="border-t border-[#dce2ea] bg-white dark:border-slate-800 dark:bg-[#0c1726] max-h-48 overflow-y-auto">
            <table className="w-full text-[11px] text-left">
              <thead className="sticky top-0 bg-[#eff2f5] dark:bg-[#112035] font-mono text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-1.5">Giờ</th>
                  <th className="px-3 py-1.5">Bộ phận</th>
                  <th className="px-3 py-1.5">Sự kiện</th>
                  <th className="px-3 py-1.5">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {state.eventLog.map((evt) => (
                  <tr key={evt.id}>
                    <td className="px-3 py-1.5 font-mono tabular-nums text-slate-500 whitespace-nowrap">{evt.timestamp}</td>
                    <td className="px-3 py-1.5 font-semibold whitespace-nowrap">{evt.party}</td>
                    <td className="px-3 py-1.5 text-navy-900 dark:text-slate-100">
                      {evt.action} — <span className="text-slate-500 dark:text-slate-400">{evt.result}</span>
                    </td>
                    <td className="px-3 py-1.5 font-mono text-[10px] font-bold">{evt.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4-PART REAL-WORLD FIELD GUIDE CARD (Never clipped! Always readable!) */}
      {selectedNode && (
        <div className="card-surface p-5 space-y-4 border-l-4 border-l-petrol-600">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3.5">
            <div className="flex items-center gap-3.5">
              <div className="rounded-xl bg-slate-50 p-2 border border-slate-200 dark:bg-[#112035] dark:border-slate-700 shrink-0">
                <StationIllustration
                  kind={resolveStationKind(selectedNode, sceneKey)}
                  status={selectedNode.id === state.currentNodeId ? 'active' : state.completedNodeIds.includes(selectedNode.id) ? 'done' : 'pending'}
                  size="md"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#0a1628] text-petrol-300">
                    TRẠM {selectedNode.stepNumber} · {selectedNode.department}
                  </span>
                  <span className="text-xs text-slate-500">{selectedNode.durationHint}</span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 dark:text-white mt-1">
                  {selectedNode.titleVi}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Trạng thái lô hàng: <strong>{selectedNode.shipmentStatusText}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onStateChange(jumpToSimulationNode(scenario, state, selectedNode.id))}
                className="btn-secondary py-1.5 text-xs"
              >
                <Truck className="h-3.5 w-3.5 text-petrol-600" />
                Đưa lô hàng tới trạm này
              </button>
              {selectedNode.linkedSection && onJumpToSection && (
                <button
                  type="button"
                  onClick={() => onJumpToSection(selectedNode.linkedSection!)}
                  className="btn-primary py-1.5 text-xs"
                >
                  Làm bài tập trạm này <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Exactly 4 clear Field Guide sections */}
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3.5 text-xs">
            {/* 1. What happens in real life */}
            <div className="panel-inset p-3.5 space-y-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wide text-petrol-700 dark:text-petrol-300 flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5" /> 1. Ngoài thực tế diễn ra gì?
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                {selectedNode.realWorldExplainVi ||
                  `Tại công đoạn này, bộ phận tiếp nhận ${selectedNode.inputs.join(', ').toLowerCase()} để tạo ra ${selectedNode.outputs.join(', ').toLowerCase()}. Sau đó: ${selectedNode.nextStepSummary}`}
              </p>
              <ul className="space-y-1 text-navy-900 dark:text-slate-100 font-medium pt-1">
                {selectedNode.requiredActions.map((a) => (
                  <li key={a} className="flex items-start gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Who handles it */}
            <div className="panel-inset p-3.5 space-y-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-sky-600" /> 2. Ai trực tiếp đứng xử lý?
              </div>
              <div className="rounded-md bg-white border border-slate-200 p-2.5 dark:bg-[#0c1726] dark:border-slate-700">
                <div className="text-sm font-bold text-navy-900 dark:text-white">{selectedNode.responsibleParty}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Phòng ban: {selectedNode.department}</div>
              </div>
              <div className="space-y-1 pt-1">
                <div className="text-[10px] font-mono uppercase text-slate-400">Hồ sơ nhận vào (Input)</div>
                <div className="text-slate-700 dark:text-slate-300">{selectedNode.inputs.join(' · ')}</div>
              </div>
            </div>

            {/* 3. Documents & Common mistakes */}
            <div className="panel-inset p-3.5 space-y-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5" /> 3. Chứng từ &amp; Lỗi hay gặp
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.documents.map((d) => (
                  <span key={d} className="status-pill bg-blue-50 border-blue-200 text-blue-800 font-mono text-[10px] dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-300">
                    {d}
                  </span>
                ))}
              </div>
              <div className="space-y-1 pt-1">
                {selectedNode.potentialRisks.map((r) => (
                  <div key={r} className="flex items-start gap-1.5 text-[11px] text-rose-700 dark:text-rose-300">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </div>
                ))}
                {selectedNode.commonMistakes.map((m) => (
                  <div key={m} className="text-[11px] text-amber-800 dark:text-amber-300">
                    • Tránh nhầm: {m}
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Your mission at this station */}
            <div className="rounded-lg border border-petrol-200 bg-petrol-50/60 p-3.5 space-y-2.5 flex flex-col justify-between dark:border-petrol-800/60 dark:bg-petrol-950/30">
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wide text-petrol-800 dark:text-petrol-300">
                  4. Nhiệm vụ của bạn tại trạm
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {selectedNode.linkedSection
                    ? `Phần thực hành của trạm này nằm ở mục "${selectedNode.linkedSection}". Bạn có thể bấm nút bên dưới để mở thẳng ô thao tác.`
                    : `Đây là bước bối cảnh giúp bạn hiểu luồng chuyển giao thực tế sang bước kế tiếp: ${selectedNode.nextStepSummary}`}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 pt-2">
                {selectedNode.linkedSection && onJumpToSection && (
                  <button
                    type="button"
                    onClick={() => onJumpToSection(selectedNode.linkedSection!)}
                    className="btn-primary py-1.5 text-[11px] w-full"
                  >
                    Mở ô thực hành: {selectedNode.linkedSection} →
                  </button>
                )}
                <Link
                  href={`/lessons/${selectedNode.relatedLessonSlug}?returnTo=${encodeURIComponent(returnPath)}`}
                  className="btn-secondary py-1.5 text-[11px] w-full"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Đọc lý thuyết trạm này
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

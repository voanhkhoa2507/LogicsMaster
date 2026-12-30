'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from '@xyflow/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  AlertTriangle,
  Truck,
  FileText,
  DollarSign,
  X,
  BookOpen,
  FlaskConical,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ChevronRight,
  Zap,
  Info,
} from 'lucide-react';
import type {
  SimulationScenario,
  SimulationState,
  ProcessNodeDef,
  FlowType,
  IncidentTrigger,
} from '@/lib/simulation-types';
import {
  getVisibleOrderedNodes,
  advanceSimulationStep,
  previousSimulationStep,
  jumpToSimulationNode,
  triggerManualIncident,
  resolveIncidentDecision,
} from '@/lib/simulation-engine';
import { cn } from '@/lib/utils';

const LANE_H = 122;
const Y0 = 26;

const FLOW_META: Record<FlowType, { label: string; color: string; strokeDash?: string }> = {
  PHYSICAL: { label: 'Physical (Hàng hóa)', color: '#0d9488' },
  INFORMATION: { label: 'Information & Docs', color: '#2563eb', strokeDash: '6 4' },
  FINANCIAL: { label: 'Financial (Dòng tiền)', color: '#d97706', strokeDash: '2 4' },
};

interface CustomNodeData extends Record<string, unknown> {
  def: ProcessNodeDef;
  status: 'pending' | 'active' | 'done' | 'incident';
  isSelected: boolean;
  onInspect: (def: ProcessNodeDef) => void;
}

function LogisticsStepNode({ data }: NodeProps<Node<CustomNodeData>>) {
  const { def, status, isSelected, onInspect } = data;
  const flowColor = FLOW_META[def.primaryFlow].color;

  const statusClasses =
    status === 'incident'
      ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/35 dark:bg-rose-950/60 dark:border-rose-500'
      : status === 'active'
        ? 'border-petrol-600 bg-petrol-50 ring-2 ring-petrol-500/40 dark:bg-petrol-950/70 dark:border-petrol-400'
        : status === 'done'
          ? 'border-emerald-500/70 bg-white dark:bg-[#0c1a2e] dark:border-emerald-500/60'
          : 'border-[#cbd5e1] bg-white hover:border-petrol-400 dark:border-slate-700 dark:bg-[#0c1726]';

  return (
    <div
      onClick={() => onInspect(def)}
      className={cn(
        'relative w-[206px] rounded-md border px-2.5 py-2 cursor-pointer transition-all select-none',
        statusClasses,
        isSelected && 'shadow-glow'
      )}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !bg-slate-400 !border-white dark:!border-slate-900" />
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !bg-petrol-600 !border-white dark:!border-slate-900" />

      {/* Moving Shipment Marker on Active Physical Node */}
      {status === 'active' && (
        <span
          title="Vị trí hiện tại của lô hàng"
          className="absolute -top-2.5 -right-2 inline-flex items-center gap-0.5 rounded-full bg-petrol-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white shadow-sm animate-pulse"
        >
          <Truck className="h-2.5 w-2.5" /> LIVE
        </span>
      )}
      {status === 'incident' && (
        <span className="absolute -top-2.5 -right-2 inline-flex items-center gap-0.5 rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white animate-pulse">
          <AlertTriangle className="h-2.5 w-2.5" /> ALERT
        </span>
      )}

      <div className="flex items-center justify-between gap-1 mb-1">
        <span
          className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded text-white"
          style={{ backgroundColor: flowColor }}
        >
          B{def.stepNumber}
        </span>
        <span className="font-mono text-[9px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 truncate">
          {def.department}
        </span>
        {status === 'done' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
      </div>

      <div className="text-[11px] font-bold leading-snug text-navy-900 dark:text-slate-100 line-clamp-2">
        {def.titleVi}
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-slate-500 dark:text-slate-400">
        <span className="truncate max-w-[115px]">{def.documents[0] || '—'}</span>
        <span>{def.durationHint}</span>
      </div>
    </div>
  );
}

interface SwimlaneNodeData extends Record<string, unknown> {
  label: string;
  department: string;
  color: string;
  width: number;
  height: number;
  even: boolean;
}

function SwimlaneBackdropNode({ data }: NodeProps<Node<SwimlaneNodeData>>) {
  return (
    <div
      style={{ width: data.width, height: data.height }}
      className={cn(
        'pointer-events-none rounded-md border border-dashed border-slate-200/90 dark:border-slate-800/90 flex items-stretch',
        data.even ? 'bg-slate-50/60 dark:bg-white/[0.015]' : 'bg-white/40 dark:bg-white/[0.03]'
      )}
    >
      <div className="w-[152px] shrink-0 border-r border-slate-200/90 dark:border-slate-800/90 px-3 py-2 flex flex-col justify-center">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-1 rounded-full shrink-0" style={{ backgroundColor: data.color }} />
          <span className="text-[11px] font-bold text-navy-900 dark:text-slate-200 leading-tight">{data.label}</span>
        </div>
        <span className="font-mono text-[9px] uppercase text-slate-400 mt-0.5 pl-2.5">{data.department}</span>
      </div>
    </div>
  );
}

const nodeTypes = {
  logisticsStep: LogisticsStepNode,
  swimlane: SwimlaneBackdropNode,
};

export function ProcessMapCanvas({
  scenario,
  state,
  onStateChange,
  returnPath,
  heightClass = 'h-[430px]',
  hideInlineIncidentPanel = false,
}: {
  scenario: SimulationScenario;
  state: SimulationState;
  onStateChange: (next: SimulationState) => void;
  returnPath: string;
  heightClass?: string;
  hideInlineIncidentPanel?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [stepByStep, setStepByStep] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [layers, setLayers] = useState<Record<FlowType, boolean>>({
    PHYSICAL: true,
    INFORMATION: true,
    FINANCIAL: true,
  });
  const [inspectedNode, setInspectedNode] = useState<ProcessNodeDef | null>(null);
  const [showEventLog, setShowEventLog] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeIncident: IncidentTrigger | null = useMemo(
    () =>
      state.activeIncidentId
        ? scenario.incidents.find((i) => i.id === state.activeIncidentId) || null
        : null,
    [scenario.incidents, state.activeIncidentId]
  );

  // Stop playback automatically when an incident pauses execution
  useEffect(() => {
    if (activeIncident && playing) {
      setPlaying(false);
    }
  }, [activeIncident, playing]);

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
    const intervalMs = speed === 2 ? 900 : speed === 1 ? 1800 : 3200;
    timerRef.current = setInterval(() => {
      handleNext();
    }, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [playing, speed, handleNext]);

  const orderedNodes = useMemo(
    () => getVisibleOrderedNodes(scenario, state.activeBranchTag),
    [scenario, state.activeBranchTag]
  );
  const currentIdx = Math.max(0, orderedNodes.findIndex((n) => n.id === state.currentNodeId));
  const currentNode = orderedNodes[currentIdx];

  const handleInspect = useCallback(
    (def: ProcessNodeDef) => {
      setInspectedNode(def);
      if (stepByStep) {
        // Allow quick jump inspection hint without forcing destructive reset
      }
    },
    [stepByStep]
  );

  const { rfNodes, rfEdges } = useMemo(() => {
    const visibleNodeIds = new Set(orderedNodes.map((n) => n.id));
    const maxX = Math.max(1200, ...orderedNodes.map((n) => n.x + 260));

    const laneNodes: Node[] = scenario.lanes.map((lane, idx) => ({
      id: `lane_${lane.id}`,
      type: 'swimlane',
      position: { x: 0, y: Y0 + idx * LANE_H - 12 },
      draggable: false,
      selectable: false,
      zIndex: -1,
      data: {
        label: lane.label,
        department: lane.department,
        color: lane.color,
        width: maxX,
        height: LANE_H - 8,
        even: idx % 2 === 0,
      },
    }));

    const stepNodes: Node[] = orderedNodes.map((n) => {
      const isInc = state.activeIncidentId
        ? scenario.incidents.some((inc) => inc.id === state.activeIncidentId && inc.atNodeId === n.id)
        : false;
      const status: CustomNodeData['status'] = isInc
        ? 'incident'
        : n.id === state.currentNodeId
          ? 'active'
          : state.completedNodeIds.includes(n.id)
            ? 'done'
            : 'pending';
      return {
        id: n.id,
        type: 'logisticsStep',
        position: { x: n.x, y: n.y },
        draggable: false,
        data: {
          def: n,
          status,
          isSelected: inspectedNode?.id === n.id,
          onInspect: handleInspect,
        },
      };
    });

    const edges: Edge[] = scenario.edges
      .filter(
        (e) =>
          visibleNodeIds.has(e.source) &&
          visibleNodeIds.has(e.target) &&
          (!e.branchTag || e.branchTag === state.activeBranchTag) &&
          layers[e.flowType]
      )
      .map((e) => {
        const meta = FLOW_META[e.flowType];
        const isActiveEdge = e.source === state.currentNodeId || e.target === state.currentNodeId;
        const isDoneEdge =
          state.completedNodeIds.includes(e.source) &&
          (state.completedNodeIds.includes(e.target) || e.target === state.currentNodeId);
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: isActiveEdge || (e.flowType === 'INFORMATION' && isDoneEdge),
          label: e.label,
          labelStyle: {
            fontSize: 9,
            fontFamily: 'var(--font-mono)',
            fontWeight: 600,
            fill: meta.color,
          },
          labelBgStyle: {
            fill: 'rgba(255,255,255,0.9)',
            fillOpacity: 0.9,
          },
          style: {
            stroke: meta.color,
            strokeWidth: isActiveEdge ? 2.6 : isDoneEdge ? 2 : 1.5,
            strokeDasharray: meta.strokeDash,
            opacity: isActiveEdge || isDoneEdge ? 1 : 0.65,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: meta.color,
            width: 14,
            height: 14,
          },
        };
      });

    return { rfNodes: [...laneNodes, ...stepNodes], rfEdges: edges };
  }, [
    orderedNodes,
    scenario.lanes,
    scenario.edges,
    scenario.incidents,
    state.activeBranchTag,
    state.activeIncidentId,
    state.completedNodeIds,
    state.currentNodeId,
    layers,
    inspectedNode?.id,
    handleInspect,
  ]);

  return (
    <div className="card-surface overflow-hidden">
      {/* Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#dce2ea] bg-[#eff2f5]/80 px-3 py-2 dark:border-slate-800 dark:bg-[#0f1d30]">
        {/* Playback */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onStateChange(previousSimulationStep(scenario, state))}
            title="Bước trước"
            className="btn-secondary px-2 py-1 text-xs"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            disabled={Boolean(activeIncident)}
            className="btn-primary px-3 py-1 text-xs"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Tạm dừng' : 'Chạy mô phỏng'}
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={Boolean(activeIncident)}
            title="Bước tiếp theo"
            className="btn-secondary px-2.5 py-1 text-xs"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tiếp</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setInspectedNode(null);
              const first = orderedNodes[0];
              if (first) {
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
                    lcCompliance: 'PASS',
                    customerSatisfaction: 92,
                    riskLevel: 'LOW',
                  },
                });
              }
            }}
            title="Chạy lại từ đầu"
            className="btn-secondary px-2 py-1 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <select
            aria-label="Tốc độ mô phỏng"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 2)}
            className="rounded border border-[#cbd5e1] bg-white px-1.5 py-1 font-mono text-[11px] font-semibold dark:border-slate-700 dark:bg-[#112035]"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
          </select>

          <label className="hidden xl:inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 ml-1 cursor-pointer">
            <input
              type="checkbox"
              checked={stepByStep}
              onChange={(e) => setStepByStep(e.target.checked)}
              className="accent-petrol-600"
            />
            Step-by-step
          </label>
        </div>

        {/* 3 Flow Layer Toggles + Incident Injector */}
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
            onClick={() => setShowMiniMap((v) => !v)}
            className={cn(
              'rounded border px-2 py-1 text-[11px] font-semibold transition',
              showMiniMap
                ? 'border-petrol-600 bg-petrol-50 text-petrol-700 dark:bg-petrol-950/60 dark:text-petrol-300'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0c1726] dark:text-slate-300'
            )}
          >
            MiniMap
          </button>

          {!hideInlineIncidentPanel && scenario.incidents.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                const next = triggerManualIncident(scenario, state);
                onStateChange(next);
                const incNode = scenario.nodes.find((n) => n.id === next.currentNodeId);
                if (incNode) setInspectedNode(incNode);
              }}
              className="inline-flex items-center gap-1 rounded border border-rose-400 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-600 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <Zap className="h-3 w-3" /> Kích hoạt sự cố
            </button>
          )}
        </div>
      </div>

      {/* Active Step Narrative Strip */}
      {currentNode && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce2ea] bg-white px-4 py-2 text-xs dark:border-slate-800 dark:bg-[#0c1726]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-petrol-600 text-white shrink-0">
              BƯỚC {currentNode.stepNumber}/{orderedNodes.length}
            </span>
            <span className="font-bold text-navy-900 dark:text-white truncate">{currentNode.titleVi}</span>
            <span className="hidden md:inline text-slate-500 dark:text-slate-400 truncate">
              — {currentNode.shipmentStatusText}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setInspectedNode(currentNode)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-petrol-700 hover:underline dark:text-petrol-300"
            >
              <Info className="h-3.5 w-3.5" /> Chi tiết công đoạn
            </button>
            <button
              type="button"
              onClick={() => setShowEventLog((v) => !v)}
              className="inline-flex items-center gap-1 rounded border border-[#dce2ea] px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 hover:bg-[#eff2f5] dark:border-slate-700 dark:text-slate-300"
            >
              <Clock className="h-3 w-3" /> Log ({state.eventLog.length})
            </button>
          </div>
        </div>
      )}

      {/* Main Canvas + Side Node Inspector */}
      <div className="relative flex flex-col lg:flex-row">
        <div className={cn('flex-1 min-w-0 relative bg-[#f8fafb] dark:bg-[#060d17]', heightClass)}>
          <div className="pointer-events-none absolute top-2 right-2 z-10 rounded bg-white/90 px-2 py-0.5 font-mono text-[10px] text-slate-500 border border-slate-200 dark:bg-[#0c1726]/90 dark:border-slate-700 dark:text-slate-400">
            Dùng nút +/− để thu phóng (không cướp cuộn trang)
          </div>
          {mounted ? (
            <ReactFlow
              nodes={rfNodes}
              edges={rfEdges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.14, maxZoom: 1 }}
              minZoom={0.35}
              maxZoom={1.5}
              zoomOnScroll={false}
              preventScrolling={false}
              nodesDraggable={false}
              nodesConnectable={false}
            >
              <Background gap={24} size={1} color="rgba(100,116,139,0.16)" />
              <Controls showInteractive={false} />
              {showMiniMap && (
                <MiniMap
                  pannable
                  zoomable
                  nodeColor={(n) => {
                    if (n.type === 'swimlane') return 'transparent';
                    const d = n.data as CustomNodeData;
                    if (d.status === 'incident') return '#dc2626';
                    if (d.status === 'active') return '#0e7490';
                    if (d.status === 'done') return '#10b981';
                    return '#94a3b8';
                  }}
                />
              )}
            </ReactFlow>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              Đang khởi tạo bản đồ quy trình tương tác...
            </div>
          )}
        </div>

        {/* Node Detail Inspector Panel (All 13 Required Fields, never clipped!) */}
        {inspectedNode && (
          <aside className="lg:w-[350px] w-full border-t lg:border-t-0 lg:border-l border-[#dce2ea] bg-white dark:border-slate-800 dark:bg-[#0c1726] lg:max-h-[560px] overflow-y-auto p-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-navy-900 text-petrol-300">
                  STEP {inspectedNode.stepNumber} · {inspectedNode.department}
                </span>
                <h3 className="text-sm font-bold text-navy-900 dark:text-white mt-1">
                  {inspectedNode.titleVi}
                </h3>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Phụ trách: <strong>{inspectedNode.responsibleParty}</strong> · {inspectedNode.durationHint}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedNode(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-slate-400 mb-1">Đầu vào (Inputs)</div>
              <ul className="space-y-0.5 text-slate-700 dark:text-slate-300">
                {inspectedNode.inputs.map((i) => <li key={i}>• {i}</li>)}
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-petrol-600 dark:text-petrol-400 mb-1">Công việc cần làm</div>
              <ul className="space-y-0.5 text-navy-900 dark:text-slate-100 font-medium">
                {inspectedNode.requiredActions.map((a) => <li key={a}>✓ {a}</li>)}
              </ul>
            </div>

            <div>
              <div className="font-mono text-[10px] font-semibold uppercase text-slate-400 mb-1">Đầu ra (Outputs) &amp; Chứng từ</div>
              <div className="flex flex-wrap gap-1 mb-1">
                {inspectedNode.documents.map((d) => (
                  <span key={d} className="status-pill border-blue-200 bg-blue-50 text-blue-800 font-mono text-[10px] dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                    {d}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{inspectedNode.outputs.join(' · ')}</p>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-[#112035]">
              <div className="font-mono text-[10px] font-semibold uppercase text-slate-400">Bước kế tiếp</div>
              <p className="text-[11px] text-navy-900 dark:text-slate-200 mt-0.5">{inspectedNode.nextStepSummary}</p>
            </div>

            <div className="rounded-md border border-rose-200 bg-rose-50/60 p-2.5 dark:border-rose-900/50 dark:bg-rose-950/25 space-y-1">
              <div className="font-mono text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">Rủi ro &amp; Lỗi thường gặp</div>
              {inspectedNode.potentialRisks.map((r) => <div key={r} className="text-[11px] text-rose-800 dark:text-rose-200">⚠ {r}</div>)}
              {inspectedNode.commonMistakes.map((m) => <div key={m} className="text-[11px] text-amber-800 dark:text-amber-300">✕ {m}</div>)}
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onStateChange(jumpToSimulationNode(scenario, state, inspectedNode.id))}
                className="btn-secondary py-1.5 text-[11px] w-full"
              >
                <ChevronRight className="h-3.5 w-3.5" /> Nhảy tới bước này trên mô phỏng
              </button>
              <Link
                href={`/lessons/${inspectedNode.relatedLessonSlug}?returnTo=${encodeURIComponent(returnPath)}`}
                className="btn-primary py-1.5 text-[11px] w-full"
              >
                <BookOpen className="h-3.5 w-3.5" /> Học lý thuyết liên quan
              </Link>
              {inspectedNode.relatedLabSlug && (
                <Link href={`/labs/${inspectedNode.relatedLabSlug}`} className="btn-secondary py-1.5 text-[11px] w-full">
                  <FlaskConical className="h-3.5 w-3.5" /> Mở Lab chuyên sâu
                </Link>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Inline Incident Resolution Panel (No spoilers on unselected choices!) */}
      {!hideInlineIncidentPanel && activeIncident && (
        <div className="border-t-2 border-rose-500 bg-rose-50/90 p-4 dark:bg-rose-950/40 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-mono text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                  SỰ CỐ {activeIncident.severity} — CHỌN PHƯƠNG ÁN XỬ LÝ
                </div>
                <h4 className="text-sm font-bold text-navy-900 dark:text-white">{activeIncident.titleVi}</h4>
                <p className="text-xs text-slate-700 dark:text-slate-200 mt-0.5">{activeIncident.causeVi}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activeIncident.evidence.map((ev) => (
                <span key={ev.label} className="status-pill bg-white border-rose-300 text-rose-900 font-mono text-[10px] dark:bg-[#0c1726] dark:text-rose-200">
                  {ev.label}: {ev.value}
                </span>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
            {activeIncident.options.map((opt, idx) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  const res = resolveIncidentDecision(scenario, state, activeIncident.id, opt.id);
                  onStateChange(res.state);
                }}
                className="rounded-md border border-slate-300 bg-white p-3 text-left text-xs hover:border-petrol-600 hover:bg-petrol-50/40 transition dark:border-slate-700 dark:bg-[#0c1726] dark:hover:border-petrol-400"
              >
                <div className="font-mono text-[10px] font-bold text-slate-400 mb-1">
                  Phương án {String.fromCharCode(65 + idx)}
                </div>
                <div className="font-semibold text-navy-900 dark:text-white leading-snug">{opt.labelVi}</div>
                <div className="mt-2 text-[10px] font-semibold text-petrol-700 dark:text-petrol-300">
                  Chọn để xem hệ quả →
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Collapsible Structured Event Log */}
      {showEventLog && (
        <div className="border-t border-[#dce2ea] bg-white dark:border-slate-800 dark:bg-[#0c1726] max-h-48 overflow-y-auto">
          <table className="w-full text-[11px] text-left">
            <thead className="sticky top-0 bg-[#eff2f5] dark:bg-[#112035] font-mono text-[10px] uppercase text-slate-500">
              <tr>
                <th className="px-3 py-1.5">Giờ</th>
                <th className="px-3 py-1.5">Bộ phận</th>
                <th className="px-3 py-1.5">Hành động</th>
                <th className="px-3 py-1.5">Kết quả</th>
                <th className="px-3 py-1.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {state.eventLog.map((evt) => (
                <tr key={evt.id}>
                  <td className="px-3 py-1.5 font-mono tabular-nums text-slate-500 whitespace-nowrap">{evt.timestamp}</td>
                  <td className="px-3 py-1.5 font-semibold whitespace-nowrap">{evt.party}</td>
                  <td className="px-3 py-1.5 text-navy-900 dark:text-slate-100">{evt.action}</td>
                  <td className="px-3 py-1.5 text-slate-600 dark:text-slate-300">{evt.result}</td>
                  <td className="px-3 py-1.5">
                    <span
                      className={cn(
                        'status-pill font-mono text-[9px]',
                        evt.status === 'ALERT' || evt.status === 'ERROR'
                          ? 'border-rose-300 bg-rose-50 text-rose-700'
                          : evt.status === 'DECISION'
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : evt.status === 'DONE'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-slate-300 bg-slate-50 text-slate-600'
                      )}
                    >
                      {evt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

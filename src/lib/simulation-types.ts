export type FlowType = 'PHYSICAL' | 'INFORMATION' | 'FINANCIAL';

export type WorldSceneType =
  | 'OCEAN_EXPORT'
  | 'AIR_CARGO'
  | 'CUSTOMS'
  | 'WAREHOUSE'
  | 'TMS_FLEET'
  | 'SCM_NETWORK'
  | 'ENTERPRISE_3PL';

export type StationIconKind =
  | 'factory'
  | 'truck'
  | 'weighbridge'
  | 'customs'
  | 'port_crane'
  | 'vessel'
  | 'airport'
  | 'warehouse_wms'
  | 'bank'
  | 'consignee'
  | 'office';

export interface ProcessLane {
  id: string;
  label: string;
  department: string;
  color: string; // accent hex for subtle lane header badge
}

export interface ProcessNodeDef {
  id: string;
  stepNumber: number;
  laneId: string;
  titleVi: string;
  shortLabel?: string;
  department: string;
  responsibleParty: string;
  primaryFlow: FlowType;
  inputs: string[];
  requiredActions: string[];
  outputs: string[];
  documents: string[];
  nextStepSummary: string;
  potentialRisks: string[];
  commonMistakes: string[];
  relatedLessonSlug: string;
  relatedLabSlug?: string;
  shipmentStatusText: string;
  costImpactUsd: number;
  durationHint: string;
  isPhysicalMarker?: boolean;
  branchTag?: string; // undefined = shared trunk; string = only active when branch matches
  stationKind?: StationIconKind;
  realWorldExplainVi?: string;
  linkedSection?: string;
  x: number;
  y: number;
}

export interface ProcessEdgeDef {
  id: string;
  source: string;
  target: string;
  flowType: FlowType;
  label?: string;
  branchTag?: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface BranchOption {
  id: string;
  labelVi: string;
  branchTag: string;
  quality: 'OPTIMAL' | 'ACCEPTABLE' | 'NEGATIVE';
  consequenceVi: string;
  costDeltaUsd: number;
  etdDeltaDays: number;
  etaDeltaDays: number;
  transshipmentAdded?: string;
  lcCompliance: 'PASS' | 'AT_RISK' | 'VIOLATED';
  customerSatisfactionDelta: number;
  riskLevel: RiskLevel;
  score: number; // 0..100
}

export interface IncidentTrigger {
  id: string;
  atNodeId: string;
  severity: 'WARNING' | 'CRITICAL';
  titleVi: string;
  causeVi: string;
  evidence: Array<{ label: string; value: string }>;
  options: BranchOption[];
}

export interface ShipmentTelemetry {
  shipmentId: string;
  shipper: string;
  consignee: string;
  origin: string;
  destination: string;
  commodity: string;
  grossWeight: string;
  cbm: string;
  container: string;
  incoterms: string;
  baseEtd: string;
  baseEta: string;
  deadlines: string;
  baseCostUsd: number;
  sellingRateUsd?: number;
  transshipmentDefault?: string;
}

export interface FieldHelpGuide {
  purpose: string;
  whyImportant: string;
  example: string;
  commonMistake: string;
  linkedDoc: string;
}

export interface WorkedExampleScenario {
  titleVi: string;
  contextVi: string;
  steps: Array<{
    step: number;
    fieldLabel: string;
    sampleInput: string;
    reasoningVi: string;
  }>;
  disclaimerVi: string;
}

export interface TimelineEventSeed {
  timeLabel: string;
  actor: string;
  titleVi: string;
  detailVi: string;
  status: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
}

export interface SimulationScenario {
  id: string; // matches lab.slug or case.slug
  code: string;
  type: 'LAB' | 'CASE';
  titleVi: string;
  subtitleVi: string;
  telemetry: ShipmentTelemetry;
  lanes: ProcessLane[];
  nodes: ProcessNodeDef[];
  edges: ProcessEdgeDef[];
  incidents: IncidentTrigger[];
  fieldHelps?: Record<string, FieldHelpGuide>;
  workedExample?: WorkedExampleScenario;
  initialTimeline?: TimelineEventSeed[];
  worldScene?: WorldSceneType;
  initialRiskLevel?: RiskLevel;
  initialLcCompliance?: 'PASS' | 'AT_RISK' | 'VIOLATED';
}

export interface EventLogEntry {
  id: string;
  timestamp: string;
  party: string;
  action: string;
  result: string;
  status: 'INFO' | 'DONE' | 'ALERT' | 'DECISION' | 'ERROR';
}

export interface LiveSimulationMetrics {
  totalCostUsd: number;
  costDeltaUsd: number;
  etdDeltaDays: number;
  etaDeltaDays: number;
  transshipment: string;
  lcCompliance: 'PASS' | 'AT_RISK' | 'VIOLATED';
  customerSatisfaction: number; // 0..100
  riskLevel: RiskLevel;
}

export interface SimulationState {
  scenarioId: string;
  currentNodeId: string;
  completedNodeIds: string[];
  activeIncidentId: string | null;
  activeBranchTag: string | null;
  resolvedDecisions: Record<string, string>; // incidentId -> optionId
  metrics: LiveSimulationMetrics;
  eventLog: EventLogEntry[];
  updatedAt: string;
}

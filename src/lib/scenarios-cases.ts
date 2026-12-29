import type {
  SimulationScenario,
  ProcessNodeDef,
  ProcessEdgeDef,
  FlowType,
} from './simulation-types';

const LANE_H = 122;
const COL_W = 248;
const X0 = 180;
const Y0 = 26;

function nodePos(laneIdx: number, colIdx: number) {
  return { x: X0 + colIdx * COL_W, y: Y0 + laneIdx * LANE_H };
}

function edge(
  id: string,
  source: string,
  target: string,
  flowType: FlowType,
  label?: string,
  branchTag?: string
): ProcessEdgeDef {
  return { id, source, target, flowType, label, branchTag };
}

// ============================================================
// PILOT CASE STUDY: CASE-FF-01 — BLANK SAILING (4 BRANCHES)
// ============================================================
const bsLanes = [
  { id: 'shipper', label: 'Shipper', department: 'Xuất khẩu', color: '#0e7490' },
  { id: 'cs', label: 'Forwarder CS/Ops', department: 'Điều hành', color: '#0d9488' },
  { id: 'carrier', label: 'Carrier Desk', department: 'Hãng tàu', color: '#0369a1' },
  { id: 'feeder', label: 'Feeder / Alt Route', department: 'Chuyển tải', color: '#d97706' },
  { id: 'bank', label: 'L/C Bank', department: 'Ngân hàng', color: '#7c3aed' },
  { id: 'consignee', label: 'Consignee (RTM)', department: 'Khách đích', color: '#2563eb' },
];
const bsLaneIds = bsLanes.map((l) => l.id);

export const BLANK_SAILING_SCENARIO: SimulationScenario = {
  id: 'ff-blank-sailing-delay',
  code: 'CASE-FF-01',
  type: 'CASE',
  titleVi: 'Xử lý Khủng hoảng Blank Sailing trước Hạn L/C 5 Ngày',
  subtitleVi: 'Lựa chọn phương án sẽ trực tiếp rẽ nhánh trên sơ đồ, thay đổi ETD/ETA, Chi phí, Tuân thủ L/C & Hài lòng khách hàng.',
  telemetry: {
    shipmentId: 'LM-CASE-BS-2606',
    shipper: 'HomeViet Living JSC',
    consignee: 'Nordic Home BV',
    origin: 'Cát Lái (VNSGN)',
    destination: 'Rotterdam (NLRTM)',
    commodity: '2×40\'HC Household Goods',
    grossWeight: '24,000 kg',
    cbm: '124 CBM',
    container: "2×40'HC",
    incoterms: 'CFR Rotterdam · L/C',
    baseEtd: '20/06/2027',
    baseEta: '22/07/2027',
    deadlines: 'L/C Latest Shipment Date: 24/06/2027',
    baseCostUsd: 4800,
    transshipmentDefault: 'Direct (Cancelled!)',
  },
  lanes: bsLanes,
  nodes: [
    { id: 'bs_1', stepNumber: 1, laneId: bsLaneIds[0], ...nodePos(0, 0), titleVi: 'Lô 2×40\'HC sẵn sàng', department: 'Shipper', responsibleParty: 'Export Manager', primaryFlow: 'PHYSICAL', inputs: ['2×40\'HC gia dụng'], requiredActions: ['Chuẩn bị đóng cont theo lịch 20/06'], outputs: ['Cargo Ready'], documents: ['Sales Contract', 'L/C MT700'], nextStepSummary: 'Booking MV OCEAN NOVA.', potentialRisks: ['Ràng buộc cứng Latest Ship Date 24/06'], commonMistakes: ['Không đọc kỹ điều khoản Transshipment'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Hàng sẵn sàng xuất', costImpactUsd: 0, durationHint: '1 ngày', isPhysicalMarker: true },
    { id: 'bs_2', stepNumber: 2, laneId: bsLaneIds[1], ...nodePos(1, 1), titleVi: 'Booking MV OCEAN NOVA', department: 'CS/Ops', responsibleParty: 'Senior CS', primaryFlow: 'INFORMATION', inputs: ['B/C ETD 20/06'], requiredActions: ['Theo dõi thông báo lịch tàu hàng ngày'], outputs: ['Confirmed Booking'], documents: ['Booking Confirmation'], nextStepSummary: 'Nhận thông báo sự cố từ hãng tàu.', potentialRisks: ['Rủi ro hủy chuyến mùa tắc cảng'], commonMistakes: ['Không kiểm tra backup vessel'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đã có B/C gốc ETD 20/06', costImpactUsd: 4800, durationHint: '2 ngày' },
    { id: 'bs_3', stepNumber: 3, laneId: bsLaneIds[2], ...nodePos(2, 2), titleVi: 'SỰ CỐ: Blank Sailing (Hủy chuyến)', department: 'Carrier Desk', responsibleParty: 'Carrier Ops', primaryFlow: 'INFORMATION', inputs: ['Weather & Port Congestion'], requiredActions: ['Phát thông báo cut-run sáng 18/06'], outputs: ['Blank Sailing Notice'], documents: ['Carrier Advisory Notice'], nextStepSummary: 'Forwarder phải ra quyết định trong ngày 18/06.', potentialRisks: ['Trễ L/C phạt $1,200+ & uy tín'], commonMistakes: ['Chậm thông báo cho khách hàng'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'KHẨN CẤP: Tàu MV OCEAN NOVA bị hủy!', costImpactUsd: 0, durationHint: 'Sáng 18/06' },

    // Branch 1: FEEDER (Optimal)
    { id: 'bs_b_feeder', stepNumber: 4, laneId: bsLaneIds[3], ...nodePos(3, 3), titleVi: 'Nhánh A: Feeder qua Singapore (21/06)', department: 'Feeder Ops', responsibleParty: 'CS & Feeder Desk', primaryFlow: 'PHYSICAL', inputs: ['Khách duyệt +$600', 'Check L/C Transshipment'], requiredActions: ['Chuyển 2×40\'HC sang Feeder sớm', 'Nộp lại SI/VGM mới'], outputs: ['On-Board B/L 21/06'], documents: ['Revised B/C', 'New VGM/SI'], nextStepSummary: 'Nộp L/C đúng hạn tại Ngân hàng.', potentialRisks: ['Kiểm tra L/C có cấm Transshipment không'], commonMistakes: ['Đổi tàu nhưng không nộp lại SI/VGM'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Đang trung chuyển Feeder via SIN (+$600)', costImpactUsd: 600, durationHint: 'ETD 21/06 (+1d)', isPhysicalMarker: true, branchTag: 'FEEDER_OPT' },

    // Branch 2: WAIT DIRECT (Negative)
    { id: 'bs_b_wait', stepNumber: 4, laneId: bsLaneIds[2], ...nodePos(2, 3), titleVi: 'Nhánh B: Chờ Tàu Direct sau (27/06)', department: 'Carrier Desk', responsibleParty: 'CS Staff', primaryFlow: 'PHYSICAL', inputs: ['Giữ nguyên chuyến tuần sau'], requiredActions: ['Đẩy lịch rời bến sang 27/06 (trễ 3 ngày L/C!)'], outputs: ['Late B/L 27/06'], documents: ['Delayed B/C'], nextStepSummary: 'L/C BẤT HỢP LỆ — Ngân hàng từ chối!', potentialRisks: ['Vi phạm cứng Latest Shipment Date'], commonMistakes: ['Tiết kiệm $600 để mất $1,200+ phạt L/C'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Trễ hạn L/C 3 ngày!', costImpactUsd: 1200, durationHint: 'ETD 27/06 (+7d)', isPhysicalMarker: true, branchTag: 'WAIT_DIRECT' },

    // Branch 3: SWITCH CARRIER (Acceptable)
    { id: 'bs_b_switch', stepNumber: 4, laneId: bsLaneIds[3], ...nodePos(3, 3), titleVi: 'Nhánh C: Đổi Hãng tàu Spot (22/06)', department: 'Procurement', responsibleParty: 'Pricing Lead', primaryFlow: 'PHYSICAL', inputs: ['Spot rate cao hơn +$950'], requiredActions: ['Hủy booking cũ, đặt hãng mới ETD 22/06'], outputs: ['New Carrier B/L 22/06'], documents: ['New Carrier B/C'], nextStepSummary: 'Kịp L/C nhưng đội chi phí $950.', potentialRisks: ['Phí hủy booking cũ'], commonMistakes: ['Chưa xin duyệt chênh lệch giá'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đã chuyển hãng tàu (+$950)', costImpactUsd: 950, durationHint: 'ETD 22/06 (+2d)', isPhysicalMarker: true, branchTag: 'SWITCH_CARRIER' },

    // Branch 4: AMEND LC (Acceptable/High Cost)
    { id: 'bs_b_amend', stepNumber: 4, laneId: bsLaneIds[4], ...nodePos(4, 3), titleVi: 'Nhánh D: Đàm phán Sửa L/C (+$1,200)', department: 'Trade Finance', responsibleParty: 'Shipper & Bank', primaryFlow: 'FINANCIAL', inputs: ['Yêu cầu gia hạn Latest Ship Date'], requiredActions: ['Trả phí Amendment $1,200 & chờ ngân hàng duyệt'], outputs: ['Amended L/C'], documents: ['L/C Amendment MT707'], nextStepSummary: 'Xuất tàu 27/06 an toàn L/C nhưng trễ hàng.', potentialRisks: ['Khách đích không đồng ý sửa L/C'], commonMistakes: ['Chờ duyệt quá sát ngày tàu chạy'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Đang sửa L/C MT707 (+$1,200)', costImpactUsd: 1200, durationHint: 'ETA +7d', branchTag: 'AMEND_LC' },

    { id: 'bs_5', stepNumber: 5, laneId: bsLaneIds[4], ...nodePos(4, 4), titleVi: 'Kiểm tra & Thanh toán L/C', department: 'L/C Bank', responsibleParty: 'Trade Finance Officer', primaryFlow: 'FINANCIAL', inputs: ['Full Set B/L + Transshipment Check'], requiredActions: ['Đối chiếu UCP 600: On-Board Date ≤ 24/06'], outputs: ['Payment Decision'], documents: ['B/L, CI, P/L, L/C'], nextStepSummary: 'Cập cảng Rotterdam & bàn giao.', potentialRisks: ['Từ chối thanh toán nếu trễ ngày'], commonMistakes: ['Sai số Vessel/Voyage'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Đang thẩm định chứng từ L/C', costImpactUsd: 0, durationHint: '3 ngày' },
    { id: 'bs_6', stepNumber: 6, laneId: bsLaneIds[5], ...nodePos(5, 5), titleVi: 'Cập Rotterdam & Bàn giao Consignee', department: 'Consignee', responsibleParty: 'Nordic Home BV', primaryFlow: 'PHYSICAL', inputs: ['D/O & Arrival Notice'], requiredActions: ['Nhận 2×40\'HC & đánh giá SLA'], outputs: ['POD & CSAT'], documents: ['Arrival Notice', 'POD'], nextStepSummary: 'Tổng kết bài học.', potentialRisks: ['Mất khách hàng lớn nếu trễ mùa bán'], commonMistakes: ['Thiếu hậu kiểm KPI CSAT'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Hoàn tất giao hàng tại Rotterdam', costImpactUsd: 0, durationHint: '1 ngày', isPhysicalMarker: true },
  ],
  edges: [
    edge('be_1', 'bs_1', 'bs_2', 'INFORMATION', 'Cargo Ready'),
    edge('be_2', 'bs_2', 'bs_3', 'INFORMATION', 'Cancel Alert'),
    edge('be_f1', 'bs_3', 'bs_b_feeder', 'PHYSICAL', '+$600 · ETD 21/06', 'FEEDER_OPT'),
    edge('be_f2', 'bs_b_feeder', 'bs_5', 'INFORMATION', 'B/L 21/06 ✓', 'FEEDER_OPT'),
    edge('be_w1', 'bs_3', 'bs_b_wait', 'PHYSICAL', 'Chờ 27/06', 'WAIT_DIRECT'),
    edge('be_w2', 'bs_b_wait', 'bs_5', 'FINANCIAL', 'Vi phạm L/C!', 'WAIT_DIRECT'),
    edge('be_s1', 'bs_3', 'bs_b_switch', 'PHYSICAL', '+$950 · 22/06', 'SWITCH_CARRIER'),
    edge('be_s2', 'bs_b_switch', 'bs_5', 'INFORMATION', 'B/L 22/06 ✓', 'SWITCH_CARRIER'),
    edge('be_a1', 'bs_3', 'bs_b_amend', 'FINANCIAL', 'Phí sửa $1,200', 'AMEND_LC'),
    edge('be_a2', 'bs_b_amend', 'bs_5', 'FINANCIAL', 'MT707 OK', 'AMEND_LC'),
    edge('be_end', 'bs_5', 'bs_6', 'PHYSICAL', 'Arrival RTM'),
  ],
  initialTimeline: [
    { timeLabel: '10/06 09:00', actor: 'Shipper', titleVi: 'Mở L/C & Xác nhận Booking', detailVi: 'MV OCEAN NOVA · ETD 20/06 · Latest Shipment Date 24/06.', status: 'SUCCESS' },
    { timeLabel: '17/06 16:30', actor: 'Warehouse', titleVi: 'Hoàn tất đóng 2×40\'HC', detailVi: 'Đang chờ lịch kéo cont hạ bãi Cát Lái.', status: 'INFO' },
    { timeLabel: '18/06 08:15', actor: 'Carrier Desk', titleVi: 'CẢNH BÁO BLANK SAILING', detailVi: 'Hãng tàu hủy chuyến MV OCEAN NOVA do thời tiết & tắc cảng.', status: 'CRITICAL' },
  ],
  incidents: [
    {
      id: 'inc_bs_main',
      atNodeId: 'bs_3',
      severity: 'CRITICAL',
      titleVi: 'Hãng tàu hủy chuyến MV OCEAN NOVA — Chỉ còn 5 ngày tới hạn L/C!',
      causeVi: 'Thời tiết xấu & tắc cảng mẹ buộc hãng tàu cắt chuyến (Blank Sailing). Chuyến direct kế tiếp dời sang 27/06 (trễ 3 ngày so với Latest Shipment Date 24/06).',
      evidence: [
        { label: 'L/C Latest Ship Date', value: '24/06/2027 (Còn 5 ngày)' },
        { label: 'Phạt sửa L/C dự kiến', value: '$1,200 + trễ dòng tiền' },
        { label: 'Feeder via Singapore', value: 'ETD 21/06 (+$600 tổng 2 cont)' },
      ],
      options: [
        {
          id: 'bs_opt_feeder',
          labelVi: 'Phương án A (Tối ưu): Xin duyệt văn bản chuyển sang Feeder 21/06 qua Singapore (+$600), kiểm tra Transshipment UCP 600 & cập nhật VGM/SI.',
          branchTag: 'FEEDER_OPT',
          quality: 'OPTIMAL',
          consequenceVi: 'Kịp hạn L/C (On-Board 21/06 ≤ 24/06), tiết kiệm $600 so với phí sửa L/C và được khách đánh giá cao tính chủ động.',
          costDeltaUsd: 600,
          etdDeltaDays: 1,
          etaDeltaDays: 2,
          transshipmentAdded: 'Via Singapore (Feeder)',
          lcCompliance: 'PASS',
          customerSatisfactionDelta: 8,
          riskLevel: 'LOW',
          score: 100,
        },
        {
          id: 'bs_opt_switch',
          labelVi: 'Phương án C (Chấp nhận được): Đổi sang hãng tàu Spot khác (ETD 22/06, phụ phí +$950).',
          branchTag: 'SWITCH_CARRIER',
          quality: 'ACCEPTABLE',
          consequenceVi: 'Kịp hạn L/C & đi tuyến nhanh hơn nhưng tốn thêm $350 so với đi Feeder nội bộ.',
          costDeltaUsd: 950,
          etdDeltaDays: 2,
          etaDeltaDays: 1,
          transshipmentAdded: 'Direct (Alt Carrier)',
          lcCompliance: 'PASS',
          customerSatisfactionDelta: 2,
          riskLevel: 'MEDIUM',
          score: 75,
        },
        {
          id: 'bs_opt_amend',
          labelVi: 'Phương án D (Chi phí cao): Đàm phán sửa đổi L/C gia hạn ngày giao hàng (+$1,200) và đi tàu 27/06.',
          branchTag: 'AMEND_LC',
          quality: 'ACCEPTABLE',
          consequenceVi: 'Tránh bất hợp lệ L/C nhưng đội chi phí $1,200 và giao hàng trễ 7 ngày làm ảnh hưởng kế hoạch bán hàng của đối tác.',
          costDeltaUsd: 1200,
          etdDeltaDays: 7,
          etaDeltaDays: 7,
          transshipmentAdded: 'Direct (Delayed)',
          lcCompliance: 'AT_RISK',
          customerSatisfactionDelta: -18,
          riskLevel: 'MEDIUM',
          score: 55,
        },
        {
          id: 'bs_opt_wait',
          labelVi: 'Phương án B (Rủi ro cao): Im lặng chờ chuyến trực tiếp 27/06 để khỏi trả thêm phụ phí.',
          branchTag: 'WAIT_DIRECT',
          quality: 'NEGATIVE',
          consequenceVi: 'B/L trễ 3 ngày so với Latest Shipment Date → BỘ CHỨNG TỪ BẤT HỢP LỆ L/C, ngân hàng từ chối thanh toán, thiệt hại >$1,200 + mất uy tín!',
          costDeltaUsd: 1200,
          etdDeltaDays: 7,
          etaDeltaDays: 7,
          transshipmentAdded: 'Direct (Late!)',
          lcCompliance: 'VIOLATED',
          customerSatisfactionDelta: -42,
          riskLevel: 'CRITICAL',
          score: 15,
        },
      ],
    },
  ],
};

// ============================================================
// REMAINING 6 CASE STUDY BRANCHING SCENARIOS
// ============================================================
function makeSimpleCaseScenario(params: {
  id: string;
  code: string;
  titleVi: string;
  subtitleVi: string;
  shipmentId: string;
  origin: string;
  destination: string;
  commodity: string;
  baseCostUsd: number;
  baseEtd: string;
  baseEta: string;
  deadlines: string;
  lessonSlug: string;
  lanes: Array<{ id: string; label: string; department: string; color: string }>;
  stepTitles: [string, string, string, string, string];
  incidentTitle: string;
  incidentCause: string;
  optGoodLabel: string;
  optGoodConseq: string;
  optGoodCost: number;
  optBadLabel: string;
  optBadConseq: string;
  optBadCost: number;
  optBadEta: number;
}): SimulationScenario {
  const lIds = params.lanes.map((l) => l.id);
  return {
    id: params.id,
    code: params.code,
    type: 'CASE',
    titleVi: params.titleVi,
    subtitleVi: params.subtitleVi,
    telemetry: {
      shipmentId: params.shipmentId,
      shipper: 'Enterprise Case Actor',
      consignee: 'Partner / Customer',
      origin: params.origin,
      destination: params.destination,
      commodity: params.commodity,
      grossWeight: 'Theo hồ sơ case',
      cbm: 'Theo hồ sơ case',
      container: 'Case Simulation',
      incoterms: 'Theo kịch bản',
      baseEtd: params.baseEtd,
      baseEta: params.baseEta,
      deadlines: params.deadlines,
      baseCostUsd: params.baseCostUsd,
    },
    lanes: params.lanes,
    nodes: [
      { id: `${params.id}_1`, stepNumber: 1, laneId: lIds[0], ...nodePos(0, 0), titleVi: params.stepTitles[0], department: params.lanes[0].department, responsibleParty: params.lanes[0].label, primaryFlow: 'INFORMATION', inputs: ['Bối cảnh ban đầu'], requiredActions: ['Thu thập dữ liệu'], outputs: ['Dữ liệu đầu vào'], documents: ['Case Brief'], nextStepSummary: 'Phân tích sự cố.', potentialRisks: ['Thiếu thông tin cốt lõi'], commonMistakes: ['Quyết định vội vàng'], relatedLessonSlug: params.lessonSlug, shipmentStatusText: params.stepTitles[0], costImpactUsd: 0, durationHint: 'Bước 1' },
      { id: `${params.id}_2`, stepNumber: 2, laneId: lIds[1 % lIds.length], ...nodePos(1 % lIds.length, 1), titleVi: params.stepTitles[1], department: params.lanes[1 % lIds.length].department, responsibleParty: params.lanes[1 % lIds.length].label, primaryFlow: 'INFORMATION', inputs: ['Hồ sơ sự cố'], requiredActions: ['Nhận diện điểm nghẽn'], outputs: ['Incident Alert'], documents: ['Evidence Log'], nextStepSummary: 'Ra quyết định xử lý.', potentialRisks: ['Ảnh hưởng chi phí & tuân thủ'], commonMistakes: ['Bỏ qua quy định gốc'], relatedLessonSlug: params.lessonSlug, shipmentStatusText: params.stepTitles[1], costImpactUsd: 0, durationHint: 'Sự cố' },
      { id: `${params.id}_good`, stepNumber: 3, laneId: lIds[2 % lIds.length], ...nodePos(2 % lIds.length, 2), titleVi: `Tối ưu: ${params.stepTitles[2]}`, department: params.lanes[2 % lIds.length].department, responsibleParty: params.lanes[2 % lIds.length].label, primaryFlow: 'PHYSICAL', inputs: ['Quyết định tối ưu'], requiredActions: [params.optGoodLabel.slice(0, 80)], outputs: ['Khắc phục triệt để'], documents: ['Corrective Action Plan'], nextStepSummary: 'Kiểm soát & đóng sự cố.', potentialRisks: ['Cần phối hợp chặt'], commonMistakes: ['Quên lưu bằng chứng'], relatedLessonSlug: params.lessonSlug, shipmentStatusText: 'Đang khắc phục đúng quy trình', costImpactUsd: params.optGoodCost, durationHint: 'Khắc phục', isPhysicalMarker: true, branchTag: 'GOOD' },
      { id: `${params.id}_bad`, stepNumber: 3, laneId: lIds[2 % lIds.length], ...nodePos(2 % lIds.length, 2), titleVi: `Rủi ro: ${params.stepTitles[3]}`, department: params.lanes[2 % lIds.length].department, responsibleParty: params.lanes[2 % lIds.length].label, primaryFlow: 'FINANCIAL', inputs: ['Quyết định sai lầm'], requiredActions: [params.optBadLabel.slice(0, 80)], outputs: ['Tổn thất phát sinh'], documents: ['Penalty Notice'], nextStepSummary: 'Hệ quả tiêu cực.', potentialRisks: ['Thiệt hại chi phí & uy tín'], commonMistakes: ['Chậm xử lý'], relatedLessonSlug: params.lessonSlug, shipmentStatusText: 'Phát sinh tổn thất nghiêm trọng', costImpactUsd: params.optBadCost, durationHint: 'Trễ hạn', branchTag: 'BAD' },
      { id: `${params.id}_5`, stepNumber: 4, laneId: lIds[lIds.length - 1], ...nodePos(lIds.length - 1, 3), titleVi: params.stepTitles[4], department: params.lanes[lIds.length - 1].department, responsibleParty: params.lanes[lIds.length - 1].label, primaryFlow: 'FINANCIAL', inputs: ['Kết quả xử lý'], requiredActions: ['Đánh giá bài học kinh nghiệm'], outputs: ['Case Post-Mortem'], documents: ['Lessons Learned'], nextStepSummary: 'Hoàn tất tình huống.', potentialRisks: ['Tái diễn sự cố'], commonMistakes: ['Không cập nhật SOP'], relatedLessonSlug: params.lessonSlug, shipmentStatusText: 'Tổng kết & Đánh giá Rubric', costImpactUsd: 0, durationHint: 'Đóng case' },
    ],
    edges: [
      edge(`${params.id}_e1`, `${params.id}_1`, `${params.id}_2`, 'INFORMATION', 'Hồ sơ'),
      edge(`${params.id}_eg1`, `${params.id}_2`, `${params.id}_good`, 'PHYSICAL', 'Tối ưu', 'GOOD'),
      edge(`${params.id}_eg2`, `${params.id}_good`, `${params.id}_5`, 'FINANCIAL', 'An toàn', 'GOOD'),
      edge(`${params.id}_eb1`, `${params.id}_2`, `${params.id}_bad`, 'FINANCIAL', 'Rủi ro cao', 'BAD'),
      edge(`${params.id}_eb2`, `${params.id}_bad`, `${params.id}_5`, 'FINANCIAL', 'Phạt / Lỗ', 'BAD'),
    ],
    incidents: [
      {
        id: `${params.id}_inc`,
        atNodeId: `${params.id}_2`,
        severity: 'CRITICAL',
        titleVi: params.incidentTitle,
        causeVi: params.incidentCause,
        evidence: [
          { label: 'Deadline', value: params.deadlines },
          { label: 'Tác động', value: `Rủi ro +$${params.optBadCost} nếu xử lý sai` },
        ],
        options: [
          { id: 'opt_good', labelVi: params.optGoodLabel, branchTag: 'GOOD', quality: 'OPTIMAL', consequenceVi: params.optGoodConseq, costDeltaUsd: params.optGoodCost, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 8, riskLevel: 'LOW', score: 100 },
          { id: 'opt_bad', labelVi: params.optBadLabel, branchTag: 'BAD', quality: 'NEGATIVE', consequenceVi: params.optBadConseq, costDeltaUsd: params.optBadCost, etdDeltaDays: 0, etaDeltaDays: params.optBadEta, lcCompliance: 'VIOLATED', customerSatisfactionDelta: -35, riskLevel: 'CRITICAL', score: 15 },
        ],
      },
    ],
  };
}

export const CASE_SCENARIOS: SimulationScenario[] = [
  BLANK_SAILING_SCENARIO,
  makeSimpleCaseScenario({
    id: 'ff-incomplete-rfq-demdet',
    code: 'CASE-FF-02',
    titleVi: 'Xử lý RFQ Thiếu thông tin & Khiếu nại Phí DEM/DET',
    subtitleVi: 'Thu thập chuẩn 5W1H và giải thích minh bạch miễn phí lưu bãi/lưu cont.',
    shipmentId: 'LM-CASE-DEM-02',
    origin: 'Shanghai (CNSHA)',
    destination: 'Cát Lái (VNSGN)',
    commodity: 'Thiết bị máy công nghiệp',
    baseCostUsd: 1800,
    baseEtd: 'T+5 ngày',
    baseEta: 'T+12 ngày',
    deadlines: 'Báo giá trong 4 giờ',
    lessonSlug: 'ocean-freight-fcl-lcl-bl',
    lanes: [
      { id: 'cust', label: 'Khách SME', department: 'Khách hàng', color: '#0e7490' },
      { id: 'sales', label: 'Sales / Pricing', department: 'Kinh doanh', color: '#0d9488' },
      { id: 'carrier', label: 'Hãng tàu', department: 'Free Time', color: '#2563eb' },
      { id: 'fin', label: 'Kết quả', department: 'Tài chính', color: '#d97706' },
    ],
    stepTitles: ['Khách hỏi giá thiếu info', 'Phát hiện thiếu & Khiếu nại DEM', 'Hỏi 5W1H + Xin 14d Free DEM/DET', 'Báo bừa giá 20\'GP', 'Chốt deal bền vững'],
    incidentTitle: 'Thiếu dữ liệu báo giá & Khách bức xúc vụ thu 8 triệu phí DEM đợt trước',
    incidentCause: 'Cont cũ nằm bãi Cát Lái 12 ngày vượt Free time 7 ngày.',
    optGoodLabel: 'Hỏi đủ Incoterms, HS, Dims/GW, Ready Date & giải thích rõ DEM vs DET kèm đề xuất xin 14 ngày Free.',
    optGoodConseq: 'Xây dựng niềm tin chuyên nghiệp, báo giá chính xác và ngừa phụ phí cho lô mới.',
    optGoodCost: 0,
    optBadLabel: 'Chốt ngay giá 20\'GP rẻ nhất để giữ khách rồi tính phụ phí sau.',
    optBadConseq: 'Lệch giá thực tế, tranh chấp hóa đơn và mất luôn khách hàng.',
    optBadCost: 480,
    optBadEta: 3,
  }),
  makeSimpleCaseScenario({
    id: 'ie-invoice-pl-discrepancy',
    code: 'CASE-IE-01',
    titleVi: 'Đồng bộ Sai lệch CI vs Packing List & Consignee L/C',
    subtitleVi: 'Kiểm tra chéo 3 đồng nhất trước khi nộp Hải quan & Ngân hàng L/C.',
    shipmentId: 'LM-CASE-DOC-03',
    origin: 'Cát Lái (VNSGN)',
    destination: 'Hamburg (DEHAM)',
    commodity: '1,000 vs 1,050 thùng',
    baseCostUsd: 50000,
    baseEtd: '22/06/2027',
    baseEta: '24/07/2027',
    deadlines: 'Trước Cut-off B/L',
    lessonSlug: 'international-sales-contract-lc',
    lanes: [
      { id: 'docs', label: 'Docs Officer', department: 'Chứng từ', color: '#2563eb' },
      { id: 'wh', label: 'Tally / Kho', department: 'Kiểm đếm', color: '#0d9488' },
      { id: 'bank', label: 'L/C Bank', department: 'Ngân hàng', color: '#7c3aed' },
      { id: 'fin', label: 'Quyết toán', department: 'Tài chính', color: '#d97706' },
    ],
    stepTitles: ['Soát hồ sơ trước xuất', 'Phát hiện lệch 50 thùng & sai chính tả', 'Dừng phát hành, đối chiếu Tally & sửa đồng bộ', 'Nộp bừa cho ngân hàng & HQ', 'Thanh toán L/C sạch'],
    incidentTitle: 'CI ghi 1,000 thùng nhưng P/L ghi 1,050 thùng & sai tên Consignee',
    incidentCause: 'Cập nhật thủ công giữa bộ phận Sales và Kho bị lệch phiên bản file.',
    optGoodLabel: 'Tạm dừng phát hành, xác minh phiếu xuất kho thực tế & đồng bộ CI–P/L–SI–B/L theo đúng L/C.',
    optGoodConseq: 'Tránh phạt Discrepancy L/C, tránh sửa tờ khai hải quan và thông quan êm đẹp.',
    optGoodCost: 0,
    optBadLabel: 'Cứ nộp trước, đợi ngân hàng báo lỗi mới làm đơn sửa đổi.',
    optBadConseq: 'Phạt sửa B/L, phí bất hợp lệ L/C ($220+) và giữ hàng tại cảng.',
    optBadCost: 350,
    optBadEta: 4,
  }),
  makeSimpleCaseScenario({
    id: 'ie-wrong-hs-co-rejection',
    code: 'CASE-IE-02',
    titleVi: 'Xử lý Khác biệt Mã HS giữa C/O Form VK & Tờ khai NK',
    subtitleVi: 'Áp dụng đúng 6 quy tắc GRI của WCO & bảo toàn tuân thủ kiểm tra sau thông quan.',
    shipmentId: 'LM-CASE-CUS-04',
    origin: 'Busan (KRPUS)',
    destination: 'Hải Phòng (VNHPH)',
    commodity: 'Linh kiện điện tử (8504 vs 8543)',
    baseCostUsd: 3400,
    baseEtd: '12/06/2027',
    baseEta: '19/06/2027',
    deadlines: 'Rủi ro chênh lệch 85tr VND',
    lessonSlug: 'vietnam-customs-clearance-tt39',
    lanes: [
      { id: 'imp', label: 'Compliance', department: 'Tuân thủ', color: '#0e7490' },
      { id: 'cus', label: 'Cục Hải quan', department: 'Phân loại HS', color: '#7c3aed' },
      { id: 'sup', label: 'Korea Supplier', department: 'Cấp lại C/O', color: '#2563eb' },
      { id: 'fin', label: 'Quyết toán thuế', department: 'Tài chính', color: '#d97706' },
    ],
    stepTitles: ['Nhận C/O Form VK', 'Phát hiện lệch HS 8504 vs 8543', 'Chốt HS theo GRI + Xác minh cấp lại C/O', 'Cố tình khai mã sai để né thuế', 'Hồ sơ tuân thủ bền vững'],
    incidentTitle: 'Mã HS trên C/O Form VK (8504.40) khác dự kiến khai báo (8543.70)',
    incidentCause: 'Nhà xuất khẩu áp mã cũ trước khi catalogue kỹ thuật cập nhật.',
    optGoodLabel: 'Phân loại lại đúng 6 quy tắc GRI, yêu cầu NCC xác nhận/cấp lại C/O khớp hoặc bảo đảm thuế chờ giải trình.',
    optGoodConseq: 'An toàn tuyệt đối khi kiểm tra sau thông quan (KTSTQ) và giữ ưu đãi hợp pháp.',
    optGoodCost: 120,
    optBadLabel: 'Cố tình khai theo mã HS sai trên C/O để được thuế 0%.',
    optBadConseq: 'Nguy cơ ấn định thuế, phạt vi phạm hành chính và tiền chậm nộp nghiêm trọng.',
    optBadCost: 3400,
    optBadEta: 5,
  }),
  makeSimpleCaseScenario({
    id: 'wh-inventory-variance-fefo',
    code: 'CASE-WH-01',
    titleVi: 'Giải cứu 120 thùng Sữa hạt Sắp hết hạn & Lệch Bin WMS',
    subtitleVi: 'Truy vết nguyên nhân gốc RF Scan, chuyển Bin & ưu tiên xuất FEFO.',
    shipmentId: 'LM-CASE-WH-05',
    origin: 'Bin C-08-02 (Put-away lỗi)',
    destination: 'Outbound FEFO',
    commodity: '120 thùng Sữa hạt (HSD 25d)',
    baseCostUsd: 600,
    baseEtd: 'Cycle Count 09:00',
    baseEta: 'Phục hồi IRA 100%',
    deadlines: 'Còn 25 ngày hết hạn',
    lessonSlug: 'warehouse-wms-fifo-fefo',
    lanes: [
      { id: 'cnt', label: 'Cycle Count', department: 'Kiểm kê', color: '#0e7490' },
      { id: 'wms', label: 'WMS Control', department: 'Hệ thống', color: '#2563eb' },
      { id: 'pick', label: 'FEFO Dispatch', department: 'Xuất kho', color: '#0d9488' },
      { id: 'fin', label: '5S / Kaizen', department: 'Cải tiến', color: '#d97706' },
    ],
    stepTitles: ['Cycle Count lệch 120 thùng', 'Tìm thấy ở kệ C chưa quét', 'Transfer Bin + Khóa Lot mới + Xuất FEFO', 'Trừ âm ảo kệ A', 'Khôi phục IRA & Ngừa tái lỗi'],
    incidentTitle: 'WMS báo 500 thùng tại Bin A-02-01 nhưng thực tế chỉ còn 380',
    incidentCause: 'Ca đêm cất nhầm 120 thùng sang kệ C-08-02 và quên quét barcode xác nhận.',
    optGoodLabel: 'Lập biên bản Transfer Bin C→A trên WMS, ưu tiên xuất FEFO 120 thùng ngay & siết quy trình quét RF.',
    optGoodConseq: 'Cứu toàn bộ hàng sắp hết hạn và nâng độ chính xác tồn kho IRA.',
    optGoodCost: 0,
    optBadLabel: 'Ghi giảm âm 120 thùng trên WMS cho khớp số thực kệ A.',
    optBadConseq: 'Hỏng 120 thùng sữa hạt hết hạn và sai lệch sổ sách kế toán kho.',
    optBadCost: 1850,
    optBadEta: 2,
  }),
  makeSimpleCaseScenario({
    id: 'tr-late-delivery-capacity',
    code: 'CASE-TR-01',
    titleVi: 'Xe tải 10T Hỏng giữa Tuyến trước Slot Siêu thị 6 Giờ',
    subtitleVi: 'Kích hoạt chuyển tải (Transload) Spot Market cứu OTIF & tránh phạt $300.',
    shipmentId: 'LM-CASE-TR-06',
    origin: 'Điểm sự cố (cách 60km)',
    destination: 'Kho Siêu thị (SLA 17:00)',
    commodity: '10 MT FMCG (20 pallets)',
    baseCostUsd: 112,
    baseEtd: '11:00 Sự cố',
    baseEta: '15:30 Backup',
    deadlines: 'Phạt trễ slot $300 sau 17:00',
    lessonSlug: 'transport-tms-multimodal-otif',
    lanes: [
      { id: 'drv', label: 'Xe chính 10T', department: 'Hiện trường', color: '#dc2626' },
      { id: 'tms', label: 'Dispatcher', department: 'Điều phối', color: '#0d9488' },
      { id: 'spot', label: '2×5T Backup', department: 'Chuyển tải', color: '#2563eb' },
      { id: 'dc', label: 'Siêu thị', department: 'Khách nhận', color: '#d97706' },
    ],
    stepTitles: ['11:00 Báo hỏng động cơ', 'Đe dọa trễ slot 17:00', 'Điều 2 xe 5T transload (+2.8tr)', 'Chờ sửa xe chính (21:00)', 'Bảo toàn OTIF'],
    incidentTitle: 'Xe 10T nằm đường cách kho siêu thị 60 km',
    incidentCause: 'Sự cố động cơ đột xuất; sửa chữa dự kiến mất ít nhất 8 giờ.',
    optGoodLabel: 'Điều ngay 2 xe 5T gần nhất chuyển tải kèm biên bản kiểm đếm pallet và cập nhật ETA cho kho siêu thị.',
    optGoodConseq: 'Tốn 2.8tr ($112) thuê ngoài nhưng tránh phạt slot 7.5tr ($300) và giữ uy tín OTIF.',
    optGoodCost: 112,
    optBadLabel: 'Chờ sửa xe chính để tiết kiệm chi phí thuê xe ngoài.',
    optBadConseq: 'Đến 21:00 bị đóng cổng, phạt slot $300 và tốn thêm phí lưu ca đêm.',
    optBadCost: 390,
    optBadEta: 1,
  }),
  makeSimpleCaseScenario({
    id: 'sc-demand-spike-shortage',
    code: 'CASE-SC-01',
    titleVi: 'Chiến lược Split Shipment & Dual Sourcing khi Nhu cầu +60%',
    subtitleVi: 'So sánh TCO: $16,000 cước Air khẩn vs $450,000 thiệt hại Line-down.',
    shipmentId: 'LM-CASE-SC-07',
    origin: 'Shenzhen Supplier',
    destination: 'Nhà máy Việt Nam',
    commodity: 'Bo mạch điện tử (200 đv/ngày)',
    baseCostUsd: 16000,
    baseEtd: 'Tồn kho: 10 ngày',
    baseEta: 'Sea mới: 28 ngày',
    deadlines: 'Line-down penalty: $25,000/ngày',
    lessonSlug: 'demand-planning-eoq-mrp',
    lanes: [
      { id: 'mkt', label: 'Demand +60%', department: 'Thị trường', color: '#0e7490' },
      { id: 'sop', label: 'SC Planning', department: 'S&OP', color: '#2563eb' },
      { id: 'air', label: 'Air + Sea Split', department: 'Vận chuyển', color: '#0d9488' },
      { id: 'fin', label: 'Factory TCO', department: 'Tài chính', color: '#d97706' },
    ],
    stepTitles: ['Đơn tăng vọt +60%', 'Kho chỉ đủ chạy 10 ngày vs LT 28d', 'Split Air 4,000 bộ + Sea còn lại', 'Chờ toàn bộ đường biển', 'Duy trì sản xuất & Dual Sourcing'],
    incidentTitle: 'Nguy cơ dừng dây chuyền 18 ngày liên tiếp (thiệt hại $450,000!)',
    incidentCause: 'Nhà cung cấp thiếu chip kéo dài Lead Time đường biển từ 14 lên 28 ngày.',
    optGoodLabel: 'Split Shipment: đi Air phần thiếu 18–20 ngày (~$16,000) + Sea phần còn lại, đồng thời trình S&OP kế hoạch Dual Sourcing.',
    optGoodConseq: 'ROI > 28 lần! Không dừng dây chuyền và củng cố sức chống chịu (Resilience) dài hạn.',
    optGoodCost: 16000,
    optBadLabel: 'Chờ toàn bộ bằng đường biển để tiết kiệm cước vận chuyển.',
    optBadConseq: 'Line-down 18 ngày liên tục, thiệt hại $450,000 và mất hợp đồng lớn.',
    optBadCost: 450000,
    optBadEta: 18,
  }),
];

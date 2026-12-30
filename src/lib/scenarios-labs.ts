import type {
  SimulationScenario,
  ProcessNodeDef,
  ProcessEdgeDef,
  FlowType,
  StationIconKind,
} from './simulation-types';

const LANE_H = 122;
const COL_W = 248;
const X0 = 180;
const Y0 = 26;

function nodePos(laneIdx: number, colIdx: number) {
  return { x: X0 + colIdx * COL_W, y: Y0 + laneIdx * LANE_H };
}

function makeChain(
  prefix: string,
  steps: Array<{
    laneIdx: number;
    colIdx: number;
    id: string;
    stepNumber: number;
    titleVi: string;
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
    branchTag?: string;
    stationKind?: StationIconKind;
    realWorldExplainVi?: string;
    linkedSection?: string;
  }>,
  laneIds: string[]
): ProcessNodeDef[] {
  return steps.map((s) => ({
    ...s,
    id: s.id || `${prefix}_${s.stepNumber}`,
    laneId: laneIds[s.laneIdx] || laneIds[0],
    ...nodePos(s.laneIdx, s.colIdx),
  }));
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
// 1. PILOT LAB: LAB-SEA-01 — OCEAN SHIPPING OPS (12 STEPS)
// ============================================================
const seaLanes = [
  { id: 'shipper', label: 'Shipper / Exporter', department: 'Xuất khẩu', color: '#0e7490' },
  { id: 'sales', label: 'Sales & Pricing', department: 'Kinh doanh', color: '#d97706' },
  { id: 'ops', label: 'Ops & Trucking', department: 'Điều hành', color: '#0d9488' },
  { id: 'docs', label: 'Documentation', department: 'Chứng từ', color: '#2563eb' },
  { id: 'customs', label: 'Customs (VNACCS)', department: 'Hải quan', color: '#7c3aed' },
  { id: 'carrier', label: 'Carrier & POD', department: 'Hãng tàu / Đích', color: '#0369a1' },
];
const seaLaneIds = seaLanes.map((l) => l.id);

export const OCEAN_OPS_SCENARIO: SimulationScenario = {
  id: 'ocean-shipping-ops-lab',
  code: 'LAB-SEA-01',
  type: 'LAB',
  worldScene: 'OCEAN_EXPORT',
  titleVi: 'Vận hành FCL Đường biển (VNHPH → USLAX)',
  subtitleVi: '12 bước nghiệp vụ đầu-cuối từ nhận yêu cầu Shipper đến bàn giao D/O & giải phóng hàng tại Los Angeles.',
  telemetry: {
    shipmentId: 'LM-SEA-2606-084',
    shipper: 'Woodcraft Vietnam Co., Ltd.',
    consignee: 'Pacific Living Imports LLC',
    origin: 'Hải Phòng (VNHPH)',
    destination: 'Los Angeles (USLAX)',
    commodity: 'Nội thất gỗ (HS 9403.60)',
    grossWeight: '11,500 kg',
    cbm: '62.0 CBM',
    container: 'Cần tư vấn (62 CBM)',
    incoterms: 'FOB Hai Phong (T/T 100%)',
    baseEtd: 'Chờ chốt lịch tàu',
    baseEta: 'Hạn giao < 08/07',
    deadlines: 'Cargo Ready: 12/06 · Hạn giao Mỹ: 08/07',
    baseCostUsd: 3450,
    transshipmentDefault: 'Direct (19 ngày)',
  },
  lanes: seaLanes,
  nodes: makeChain(
    'sea',
    [
      {
        laneIdx: 0,
        colIdx: 0,
        id: 'sea_1',
        stepNumber: 1,
        titleVi: 'Gửi RFQ & Yêu cầu xuất FCL',
        department: 'Shipper',
        responsibleParty: 'Ms. Ops (Woodcraft VN)',
        primaryFlow: 'INFORMATION',
        linkedSection: 'Quy hoạch Thiết bị',
        stationKind: 'factory',
        inputs: ['Đơn hàng nội thất gỗ 62 CBM', 'Hạn giao Mỹ: 08/07'],
        requiredActions: ['Cung cấp GW 11.5T, thể tích 62 CBM', 'Xác nhận Cargo Ready Date 12/06', 'Xác nhận đã T/T 100%'],
        outputs: ['Booking Brief / RFQ Email'],
        documents: ['RFQ Email', 'Cargo Ready List'],
        nextStepSummary: 'Chuyển Sales/Pricing kiểm tra container & báo giá.',
        potentialRisks: ['Sai CBM thực tế gây đặt nhầm 40\'GP thay vì 40\'HC'],
        commonMistakes: ['Quên ghi Cargo Ready Date & loại thanh toán'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Tiếp nhận yêu cầu xuất khẩu 62 CBM',
        costImpactUsd: 0,
        durationHint: '2 giờ',
      },
      {
        laneIdx: 1,
        colIdx: 1,
        id: 'sea_2',
        stepNumber: 2,
        titleVi: 'Tư vấn Container & Chốt lịch tàu',
        department: 'Sales & Pricing',
        responsibleParty: 'Pricing Executive',
        primaryFlow: 'FINANCIAL',
        linkedSection: 'Booking & Lịch tàu',
        stationKind: 'office',
        inputs: ['RFQ 62 CBM', 'Bảng lịch tàu CMA/EVG/MSC'],
        requiredActions: ['So sánh sức chứa 40\'GP vs 40\'HC cho 62 CBM', 'Đối chiếu lịch tàu với Cargo Ready 12/06 & hạn 08/07', 'Gửi báo giá + Local Charges'],
        outputs: ['Quotation Sheet', 'Xác nhận đặt chỗ'],
        documents: ['Freight Quotation', 'Sailing Schedule'],
        nextStepSummary: 'Ops gửi Booking Request lên hãng tàu.',
        potentialRisks: ['Đặt nhầm tàu trễ hạn giao hợp đồng'],
        commonMistakes: ['Không tính đủ hiệu lực báo giá (Validity) và DEM/DET'],
        relatedLessonSlug: 'maritime-containers-iso6346',
        shipmentStatusText: 'Đang phân tích loại container & lịch tàu',
        costImpactUsd: 3450,
        durationHint: '4 giờ',
      },
      {
        laneIdx: 2,
        colIdx: 2,
        id: 'sea_3',
        stepNumber: 3,
        titleVi: 'Gửi Booking Request',
        department: 'Operations',
        responsibleParty: 'Sea Ops Staff',
        primaryFlow: 'INFORMATION',
        inputs: ['Quotation đã duyệt', 'Tên tàu CMA CGM'],
        requiredActions: ['Gửi Booking Request (POL/POD, 40\'HC, Commodity)', 'Xác nhận Free Time DEM/DET'],
        outputs: ['Booking Reference'],
        documents: ['Booking Request (B/R)'],
        nextStepSummary: 'Hãng tàu trả Booking Confirmation.',
        potentialRisks: ['Thiếu chỗ mùa cao điểm (Overbooking)'],
        commonMistakes: ['Sai mã cảng UN/LOCODE (VNHPH / USLAX)'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Đã gửi Booking Request tới CMA CGM',
        costImpactUsd: 0,
        durationHint: '2 giờ',
      },
      {
        laneIdx: 5,
        colIdx: 3,
        id: 'sea_4',
        stepNumber: 4,
        titleVi: 'Cấp Booking Confirmation & Lệnh cấp rỗng',
        department: 'Shipping Line',
        responsibleParty: 'CMA CGM Booking Desk',
        primaryFlow: 'INFORMATION',
        inputs: ['Booking Request'],
        requiredActions: ['Kiểm tra space trên MV CMA MARCO', 'Phát hành B/C kèm mốc Cut-off CY/VGM/SI'],
        outputs: ['Booking Confirmation', 'Empty Release Order'],
        documents: ['Booking Confirmation (B/C)', 'Lệnh cấp rỗng'],
        nextStepSummary: 'Trucking đi lấy container rỗng về đóng hàng.',
        potentialRisks: ['Bỏ sót giờ cắt máng SI/VGM'],
        commonMistakes: ['Không kiểm tra hạn lấy rỗng & depot'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Đã có Booking Confirmation · Free 7+7',
        costImpactUsd: 0,
        durationHint: '4 giờ',
      },
      {
        laneIdx: 2,
        colIdx: 4,
        id: 'sea_5',
        stepNumber: 5,
        titleVi: 'Kéo rỗng, Đóng hàng & Bấm Seal',
        department: 'Ops & Trucking',
        responsibleParty: 'Driver & Warehouse',
        primaryFlow: 'PHYSICAL',
        inputs: ['Lệnh cấp rỗng', '62 CBM nội thất gỗ'],
        requiredActions: ['Kiểm tra cont sạch/không thủng', 'Đóng hàng chằng buộc lashing', 'Bấm Seal và cân xe tính VGM'],
        outputs: ['Container đã đóng hàng & số Seal'],
        documents: ['EIR rỗng', 'Packing Tally Sheet', 'Ảnh đóng cont'],
        nextStepSummary: 'Kéo cont hạ bãi CY cảng Hải Phòng & khai VGM.',
        potentialRisks: ['Cont thủng/ẩm làm hỏng gỗ', 'Quá tải trọng đường bộ'],
        commonMistakes: ['Không chụp ảnh trước/sau khi bấm Seal'],
        relatedLessonSlug: 'maritime-containers-iso6346',
        shipmentStatusText: 'Hàng đã đóng 40\'HC · Đang vận chuyển ra cảng',
        costImpactUsd: 0,
        durationHint: '1 ngày',
        isPhysicalMarker: true,
      },
      {
        laneIdx: 4,
        colIdx: 5,
        id: 'sea_6',
        stepNumber: 6,
        titleVi: 'Thông quan Hải quan Xuất khẩu',
        department: 'Customs',
        responsibleParty: 'Customs Broker',
        primaryFlow: 'INFORMATION',
        inputs: ['CI, P/L, B/C, HS 9403.60'],
        requiredActions: ['Truyền tờ khai xuất trên VNACCS (mô phỏng)', 'Phân luồng Xanh/Vàng/Đỏ', 'Thanh lý cổng cảng'],
        outputs: ['Tờ khai thông quan'],
        documents: ['Tờ khai XK', 'Commercial Invoice', 'Packing List'],
        nextStepSummary: 'Cho phép xếp hàng lên tàu.',
        potentialRisks: ['Chậm thông quan do sai HS Code hoặc lệch GW'],
        commonMistakes: ['Khai sai số container/Seal so với EIR hạ bãi'],
        relatedLessonSlug: 'vietnam-customs-clearance-tt39',
        shipmentStatusText: 'Tờ khai đã thông quan · Đủ điều kiện xuất',
        costImpactUsd: 0,
        durationHint: '4 giờ',
      },
      {
        laneIdx: 3,
        colIdx: 5,
        id: 'sea_7',
        stepNumber: 7,
        titleVi: 'Nộp VGM & Shipping Instruction',
        department: 'Documentation',
        responsibleParty: 'Docs Executive',
        primaryFlow: 'INFORMATION',
        linkedSection: 'An toàn & Tuân thủ',
        stationKind: 'weighbridge',
        inputs: ['Số cont/Seal', 'VGM = GW + Tare 40\'HC', 'CI/P/L'],
        requiredActions: ['Xác minh VGM theo SOLAS Reg VI/2', 'Gửi SI trước 13/06 16:00', 'Đối chiếu Consignee/Notify/Mô tả hàng'],
        outputs: ['VGM Receipt', 'SI Confirmation'],
        documents: ['SOLAS VGM Declaration', 'Shipping Instruction (SI)'],
        nextStepSummary: 'Hãng tàu phát hành Draft B/L.',
        potentialRisks: ['Trễ Cut-off bị rớt tàu (Roll-over)'],
        commonMistakes: ['Quên cộng Tare weight 3,750 kg của cont 40\'HC'],
        relatedLessonSlug: 'maritime-containers-iso6346',
        shipmentStatusText: 'Đã gửi VGM & SI · Đang chờ Draft B/L',
        costImpactUsd: 0,
        durationHint: '2 giờ',
      },
      {
        laneIdx: 3,
        colIdx: 6,
        id: 'sea_8',
        stepNumber: 8,
        titleVi: 'Duyệt Draft B/L & Hình thức Phát hành',
        department: 'Documentation',
        responsibleParty: 'Docs & Shipper',
        primaryFlow: 'INFORMATION',
        linkedSection: 'Bill of Lading',
        stationKind: 'office',
        inputs: ['Draft B/L từ hãng tàu', 'Xác nhận T/T 100%'],
        requiredActions: ['Kiểm tra từng ký tự POL/POD, GW, CBM', 'Yêu cầu Telex Release / Sea Waybill (không cần gửi bản gốc)'],
        outputs: ['Final B/L Approved'],
        documents: ['Draft Bill of Lading', 'Telex Release Notice'],
        nextStepSummary: 'Tàu xếp cont và phát hành vận đơn.',
        potentialRisks: ['Sai tên Consignee phải trả phí sửa B/L ($50–$100)'],
        commonMistakes: ['Dùng Original B/L khi khách đã T/T 100% và cần gấp'],
        relatedLessonSlug: 'international-sales-contract-lc',
        shipmentStatusText: 'Đã chốt Draft B/L · Yêu cầu Telex Release',
        costImpactUsd: 0,
        durationHint: '3 giờ',
      },
      {
        laneIdx: 5,
        colIdx: 7,
        id: 'sea_9',
        stepNumber: 9,
        titleVi: 'Xếp tàu (On-Board) & Hành trình Biển',
        department: 'Shipping Line',
        responsibleParty: 'CMA CGM Vessel Master',
        primaryFlow: 'PHYSICAL',
        inputs: ['Tờ khai thông quan', 'VGM hợp lệ'],
        requiredActions: ['Cẩu cont lên tàu MV CMA MARCO', 'Theo dõi hành trình VNHPH → USLAX (19 ngày)'],
        outputs: ['Shipped On-Board B/L'],
        documents: ['Final B/L / Sea Waybill', 'AIS Tracking Log'],
        nextStepSummary: 'Gửi Arrival Notice trước khi tàu cập USLAX.',
        potentialRisks: ['Bão biển, kẹt cảng Los Angeles'],
        commonMistakes: ['Không cập nhật ETA định kỳ cho khách hàng'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Đang hành trình trên biển (VNHPH → USLAX)',
        costImpactUsd: 0,
        durationHint: '19 ngày',
        isPhysicalMarker: true,
      },
      {
        laneIdx: 5,
        colIdx: 8,
        id: 'sea_10',
        stepNumber: 10,
        titleVi: 'Phát hành Thông báo Hàng đến',
        department: 'POD Agent / Carrier',
        responsibleParty: 'Carrier USLAX Office',
        primaryFlow: 'INFORMATION',
        linkedSection: 'Giao hàng tại POD',
        stationKind: 'port_crane',
        inputs: ['Manifest nhập khẩu', 'AMS Filing'],
        requiredActions: ['Gửi A/N trước ETA 3–5 ngày', 'Thông báo bãi container & hạn Free DEM'],
        outputs: ['Arrival Notice & Debit Note'],
        documents: ['Arrival Notice (A/N)', 'Local Charges Invoice'],
        nextStepSummary: 'Consignee thanh toán phí cảng đích.',
        potentialRisks: ['Phát sinh phí Demurrage (DEM) nếu trễ Free Time'],
        commonMistakes: ['Nhầm lẫn DEM (trong bãi cảng) với DET (ngoài cảng)'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Tàu sắp cập USLAX · Đã gửi Arrival Notice',
        costImpactUsd: 0,
        durationHint: '1 ngày',
      },
      {
        laneIdx: 1,
        colIdx: 9,
        id: 'sea_11',
        stepNumber: 11,
        titleVi: 'Thanh toán Phí đích & Nhận D/O',
        department: 'Finance & Carrier',
        responsibleParty: 'Consignee & Finance',
        primaryFlow: 'FINANCIAL',
        linkedSection: 'Quản trị Phụ phí',
        stationKind: 'bank',
        inputs: ['Arrival Notice', 'Telex Release'],
        requiredActions: ['Thanh toán THC/Local charges đích', 'Lấy Delivery Order (D/O)'],
        outputs: ['Payment Receipt', 'Delivery Order'],
        documents: ['Debit Note', 'Delivery Order (D/O)'],
        nextStepSummary: 'Nhận container ra khỏi bãi cảng USLAX.',
        potentialRisks: ['Quá hạn thanh toán gây phí lưu bãi (Storage) & DEM'],
        commonMistakes: ['Không giữ đối chiếu chứng từ trả phí DEM/DET'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Đã thanh toán phí đích · Đã cấp D/O',
        costImpactUsd: 0,
        durationHint: '4 giờ',
      },
      {
        laneIdx: 0,
        colIdx: 10,
        id: 'sea_12',
        stepNumber: 12,
        titleVi: 'Giao hàng & Hoàn trả Vỏ rỗng',
        department: 'Consignee / Trucking',
        responsibleParty: 'USLAX Drayage Team',
        primaryFlow: 'PHYSICAL',
        inputs: ['Delivery Order', 'Hải quan Mỹ thông quan'],
        requiredActions: ['Kéo cont về kho khách', 'Dỡ hàng ký POD', 'Trả vỏ rỗng đúng hạn tránh DET'],
        outputs: ['Proof of Delivery (POD)', 'Empty Return EIR'],
        documents: ['POD', 'EIR trả rỗng', 'Quyết toán Job P&L'],
        nextStepSummary: 'Đóng hồ sơ lô hàng.',
        potentialRisks: ['Trả vỏ rỗng trễ gây phí Detention (DET)'],
        commonMistakes: ['Không kiểm tra vệ sinh vỏ cont trước khi trả'],
        relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
        shipmentStatusText: 'Hoàn tất giao hàng tại kho Los Angeles!',
        costImpactUsd: 0,
        durationHint: '1 ngày',
        isPhysicalMarker: true,
      },
      // Optional branch node for incident
      {
        laneIdx: 2,
        colIdx: 6,
        id: 'sea_inc_rush',
        stepNumber: 7.5,
        titleVi: 'Phối hợp Expedite VGM & Xử lý Cổng',
        department: 'Ops Recovery',
        responsibleParty: 'Port Operations Lead',
        primaryFlow: 'INFORMATION',
        inputs: ['Yêu cầu gia hạn Cut-off 3 giờ'],
        requiredActions: ['Liên hệ cảng xin Late Gate-in', 'Cân xe tại trạm cân cảng gửi VGM khẩn'],
        outputs: ['Late Arrival Approval'],
        documents: ['Late Gate-in Letter', 'VGM Slip'],
        nextStepSummary: 'Quay lại duyệt Draft B/L đúng lịch tàu CMA.',
        potentialRisks: ['Phát sinh phụ phí Late Gate-in ($150)'],
        commonMistakes: ['Không xác nhận bằng văn bản với hãng tàu'],
        relatedLessonSlug: 'maritime-containers-iso6346',
        shipmentStatusText: 'Đã duyệt Late Gate-in · Kịp tàu CMA CGM',
        costImpactUsd: 150,
        durationHint: '3 giờ',
        branchTag: 'LATE_GATE',
      },
    ],
    seaLaneIds
  ),
  edges: [
    edge('se_1', 'sea_1', 'sea_2', 'INFORMATION', 'RFQ 62 CBM'),
    edge('se_2', 'sea_2', 'sea_3', 'FINANCIAL', 'Báo giá duyệt'),
    edge('se_3', 'sea_3', 'sea_4', 'INFORMATION', 'Booking Req'),
    edge('se_4', 'sea_4', 'sea_5', 'INFORMATION', 'B/C & Lệnh rỗng'),
    edge('se_5', 'sea_5', 'sea_6', 'PHYSICAL', 'Hạ bãi CY'),
    edge('se_5b', 'sea_5', 'sea_7', 'INFORMATION', 'Số cont/Seal/Cân'),
    edge('se_6', 'sea_6', 'sea_9', 'INFORMATION', 'Thông quan'),
    edge('se_7', 'sea_7', 'sea_8', 'INFORMATION', 'VGM + SI'),
    edge('se_7b', 'sea_7', 'sea_inc_rush', 'INFORMATION', 'Late Gate-in', 'LATE_GATE'),
    edge('se_7c', 'sea_inc_rush', 'sea_8', 'INFORMATION', 'Kịp Cut-off', 'LATE_GATE'),
    edge('se_8', 'sea_8', 'sea_9', 'INFORMATION', 'Chốt B/L Telex'),
    edge('se_9', 'sea_9', 'sea_10', 'PHYSICAL', 'Hành trình 19d'),
    edge('se_10', 'sea_10', 'sea_11', 'FINANCIAL', 'Debit Note / A/N'),
    edge('se_11', 'sea_11', 'sea_12', 'PHYSICAL', 'D/O Release'),
    edge('se_f1', 'sea_2', 'sea_11', 'FINANCIAL', 'Cước & Local'),
  ],
  incidents: [
    {
      id: 'inc_sea_vgm',
      atNodeId: 'sea_7',
      severity: 'CRITICAL',
      titleVi: 'Nguy cơ rớt tàu do trễ hạn nộp VGM (Còn 90 phút trước Cut-off)',
      causeVi: 'Xe kéo container gặp ùn tắc cao tốc Hải Phòng; trạm cân nhà máy chưa gửi phiếu xác nhận VGM cuối cùng trước hạn 13/06 16:00.',
      evidence: [
        { label: 'Cut-off VGM', value: '13/06 16:00 (còn 90 phút)' },
        { label: 'Hãng tàu', value: 'CMA CGM (chuyến kế tiếp +7 ngày)' },
        { label: 'Phí Late Gate-in', value: 'USD 150 / cont' },
      ],
      options: [
        {
          id: 'vgm_opt_a',
          labelVi: 'Xin Late Gate-in với hãng tàu (+$150), cân trực tiếp tại cảng và truyền VGM điện tử ngay trước khi đóng cầu.',
          branchTag: 'LATE_GATE',
          quality: 'OPTIMAL',
          consequenceVi: 'Bảo vệ thành công slot tàu CMA CGM ETD 15/06, cập cảng USLAX đúng ngày 04/07 (kịp hạn giao 08/07), chi phí hợp lý $150.',
          costDeltaUsd: 150,
          etdDeltaDays: 0,
          etaDeltaDays: 0,
          lcCompliance: 'PASS',
          customerSatisfactionDelta: 6,
          riskLevel: 'LOW',
          score: 100,
        },
        {
          id: 'vgm_opt_b',
          labelVi: 'Chấp nhận rớt tàu (Roll-over) sang chuyến tuần sau để khỏi tốn phí $150.',
          branchTag: 'WAIT_NEXT',
          quality: 'NEGATIVE',
          consequenceVi: 'Tàu tuần sau cập USLAX ngày 11/07 — trễ hạn giao 08/07 của khách Mỹ, phát sinh lưu bãi DEM & phạt hợp đồng!',
          costDeltaUsd: 420,
          etdDeltaDays: 7,
          etaDeltaDays: 7,
          lcCompliance: 'AT_RISK',
          customerSatisfactionDelta: -30,
          riskLevel: 'HIGH',
          score: 25,
        },
        {
          id: 'vgm_opt_c',
          labelVi: 'Khai ước lượng đại khái khối lượng VGM để kịp nộp đúng giờ rồi điều chỉnh sau.',
          branchTag: 'WAIT_NEXT',
          quality: 'NEGATIVE',
          consequenceVi: 'Vi phạm nghiêm trọng Công ước SOLAS Reg VI/2! Cảng cân kiểm tra lệch >5% sẽ giữ cont, phạt nặng và tước quyền xếp tàu.',
          costDeltaUsd: 650,
          etdDeltaDays: 5,
          etaDeltaDays: 5,
          lcCompliance: 'VIOLATED',
          customerSatisfactionDelta: -40,
          riskLevel: 'CRITICAL',
          score: 10,
        },
      ],
    },
  ],
  fieldHelps: {
    container_type: {
      purpose: 'Chọn loại container vừa đảm bảo thể tích (CBM) vừa không vượt tải trọng tối đa (Payload).',
      whyImportant: 'Chọn cont nhỏ hơn (40\'GP ~58 CBM) không chứa nổi 62 CBM; chọn thừa gây lãng phí cước biển.',
      example: '62 CBM nội thất gỗ nhẹ (11.5T) → tối ưu 1×40\'HC (68 CBM hữu dụng).',
      commonMistake: 'Nhầm dung tích lý thuyết 40\'GP (67.7 m³) với dung tích xếp thực tế (~58 m³).',
      linkedDoc: 'Container Specification Sheet (ISO 6346)',
    },
    selected_vessel: {
      purpose: 'Chọn chuyến tàu có Cut-off sau Cargo Ready Date và ETA trước hạn giao hàng của khách.',
      whyImportant: 'Đặt tàu trước ngày hàng sẵn sàng gây rớt tàu; tàu cập trễ gây phạt hợp đồng hoặc mất L/C.',
      example: 'Ready 12/06, Deadline 08/07 → CMA CGM (ETD 15/06, ETA 04/07).',
      commonMistake: 'Chỉ nhìn giá cước rẻ nhất mà quên đối chiếu Cut-off SI/VGM.',
      linkedDoc: 'Carrier Sailing Schedule',
    },
    vgm_mandatory: {
      purpose: 'Xác định quy định an toàn bắt buộc khai báo khối lượng toàn bộ container có hàng.',
      whyImportant: 'Nguyên tắc "No VGM, No Load" — thiếu VGM cảng tuyệt đối từ chối bốc cont lên tàu.',
      example: 'SOLAS VGM = Cargo GW + Packaging + Container Tare Weight.',
      commonMistake: 'Quên cộng trọng lượng vỏ container (Tare ~3,750 kg với 40\'HC).',
      linkedDoc: 'IMO SOLAS Reg. VI/2 VGM Slip',
    },
    bl_release_type: {
      purpose: 'Quyết định hình thức phát hành vận đơn để người mua lấy hàng tại cảng đích.',
      whyImportant: 'Tránh kẹt hàng tại cảng đích do chờ chuyển phát nhanh B/L gốc tốn thời gian và phí DEM.',
      example: 'Khách đã thanh toán T/T 100% → Telex Release hoặc Sea Waybill.',
      commonMistake: 'L/C yêu cầu Original B/L nhưng lại phát hành Sea Waybill.',
      linkedDoc: 'Bill of Lading / Telex Release Instruction',
    },
    dest_doc: {
      purpose: 'Xác định chứng từ báo trước khi tàu cập cảng dỡ.',
      whyImportant: 'Arrival Notice thông báo chính xác ngày cập, kho/bãi lưu cont, free time và phụ phí đích.',
      example: 'Arrival Notice (A/N) gửi 3–5 ngày trước ETA để Consignee chuẩn bị lấy D/O.',
      commonMistake: 'Nhầm Arrival Notice với Shipping Instruction (dùng ở cảng xuất).',
      linkedDoc: 'Arrival Notice (A/N)',
    },
    dem_meaning: {
      purpose: 'Phân biệt chính xác các loại phí quá hạn container tại cảng đích.',
      whyImportant: 'Tránh nhầm lẫn trách nhiệm khi khách khiếu nại hóa đơn phụ phí.',
      example: 'Demurrage (DEM): phí giữ cont quá hạn BÊN TRONG bãi cảng.',
      commonMistake: 'Đánh đồng DEM (trong cảng) với Detention DET (ngoài cảng).',
      linkedDoc: 'Carrier Free Time & DEM/DET Tariff',
    },
  },
  workedExample: {
    titleVi: 'Ví dụ minh họa: Xuất 20 CBM giày thể thao (Cát Lái → Busan)',
    contextVi: 'Tình huống mẫu ĐỘC LẬP (không trùng đáp án bài LAB-SEA-01 của bạn) giúp hiểu cách đọc hồ sơ và suy luận từng bước.',
    steps: [
      { step: 1, fieldLabel: 'Loại container', sampleInput: "20'GP", reasoningVi: '20 CBM < 28 CBM hữu dụng của cont 20\'GP nên không cần lên 40\'GP.' },
      { step: 2, fieldLabel: 'Chọn lịch tàu', sampleInput: 'ETD sau Ready Date +2 ngày', reasoningVi: 'Đảm bảo đủ thời gian kéo rỗng, đóng hàng, hạ bãi và thanh lý hải quan.' },
      { step: 3, fieldLabel: 'SOLAS VGM', sampleInput: 'GW 6,400 + Tare 2,200 = 8,600 kg', reasoningVi: 'Luôn cộng đủ Tare weight in trên cửa container.' },
      { step: 4, fieldLabel: 'Phát hành B/L', sampleInput: 'Original B/L (3/3) nếu thanh toán D/P hoặc L/C', reasoningVi: 'Giữ quyền sở hữu hàng hóa cho đến khi ngân hàng xác nhận thanh toán.' },
    ],
    disclaimerVi: 'Dữ liệu minh họa trên là lô hàng Cát Lái → Busan riêng biệt, không tiết lộ đáp án lô VNHPH → USLAX bạn đang thực hành.',
  },
};

// ============================================================
// 2. LAB-DOC-01 — EXPORT DOCUMENTATION
// ============================================================
const docLanes = [
  { id: 'shipper', label: 'Shipper / Export', department: 'Xuất khẩu', color: '#0e7490' },
  { id: 'docs', label: 'Docs Team', department: 'Chứng từ', color: '#2563eb' },
  { id: 'tally', label: 'Warehouse / Tally', department: 'Kho bãi', color: '#0d9488' },
  { id: 'carrier', label: 'Carrier B/L Desk', department: 'Hãng tàu', color: '#0369a1' },
  { id: 'moit', label: 'Customs & C/O', department: 'Hải quan / BCT', color: '#7c3aed' },
  { id: 'bank', label: 'L/C Bank', department: 'Ngân hàng', color: '#d97706' },
];

const DOC_SCENARIO: SimulationScenario = {
  id: 'export-documentation-lab',
  code: 'LAB-DOC-01',
  type: 'LAB',
  worldScene: 'OCEAN_EXPORT',
  titleVi: 'Chuỗi Chứng từ Xuất khẩu CIF Hamburg (EVFTA)',
  subtitleVi: 'Kiểm soát tính đồng nhất 3 chiều giữa CI – P/L – SI/B/L – C/O EUR.1 – L/C Bank.',
  telemetry: {
    shipmentId: 'LM-DOC-2606-019',
    shipper: 'Mekong Coffee Export Co., Ltd.',
    consignee: 'To Order of Deutsche Handelsbank AG',
    origin: 'Cát Lái (VNSGN)',
    destination: 'Hamburg (DEHAM)',
    commodity: '300 bao Cà phê Robusta (0901.11.90)',
    grossWeight: '18,300 kg (Net 18,000 kg)',
    cbm: '25.5 CBM',
    container: "1×20'GP · MSCU4829105",
    incoterms: 'CIF Hamburg · L/C',
    baseEtd: '22/06/2027',
    baseEta: '24/07/2027',
    deadlines: 'L/C Presentation: 21 ngày sau On-board',
    baseCostUsd: 2150,
  },
  lanes: docLanes,
  nodes: makeChain(
    'doc',
    [
      { laneIdx: 0, colIdx: 0, id: 'doc_1', stepNumber: 1, titleVi: 'Hợp đồng & L/C Opened', department: 'Shipper', responsibleParty: 'Export Manager', primaryFlow: 'FINANCIAL', inputs: ['Sales Contract CIF Hamburg'], requiredActions: ['Kiểm tra điều khoản L/C theo UCP 600', 'Xác nhận đơn giá USD 4.20/kg Net'], outputs: ['L/C MT700 Advice'], documents: ['Sales Contract', 'L/C MT700'], nextStepSummary: 'Kho đóng bao & kiểm đếm.', potentialRisks: ['Điều khoản L/C bất khả thi'], commonMistakes: ['Không check ngày hết hạn L/C sớm'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Đã mở L/C · Chờ đóng hàng', costImpactUsd: 0, durationHint: '1 ngày' },
      { laneIdx: 2, colIdx: 1, id: 'doc_2', stepNumber: 2, titleVi: 'Đóng 300 bao & Cân Tally', department: 'Warehouse', responsibleParty: 'Tally Officer', primaryFlow: 'PHYSICAL', linkedSection: 'Packing List', stationKind: 'truck', inputs: ['300 bao đay × 60 kg Net'], requiredActions: ['Ghi nhận vỏ bao 1 kg/bao', 'Xác nhận số cont MSCU4829105 & Tare 2,200 kg'], outputs: ['Tally Sheet & VGM Weight'], documents: ['Tally Sheet', 'Container Packing Photo'], nextStepSummary: 'Lập Commercial Invoice & Packing List.', potentialRisks: ['Nhầm Net Weight với Gross Weight'], commonMistakes: ['Không cân vỏ bao để tính đúng GW'], relatedLessonSlug: 'maritime-containers-iso6346', shipmentStatusText: 'Hoàn tất đóng cont 20\'GP', costImpactUsd: 0, durationHint: '6 giờ', isPhysicalMarker: true },
      { laneIdx: 1, colIdx: 2, id: 'doc_3', stepNumber: 3, titleVi: 'Lập Commercial Invoice & P/L', department: 'Documentation', responsibleParty: 'Docs Officer', primaryFlow: 'INFORMATION', linkedSection: 'Commercial Invoice', stationKind: 'office', inputs: ['Tally Sheet', 'L/C MT700'], requiredActions: ['Ghi rõ điều kiện Incoterms® 2020 & tổng trị giá hợp đồng', 'Đối chiếu từng ký tự Consignee'], outputs: ['Signed CI & P/L'], documents: ['Commercial Invoice', 'Packing List'], nextStepSummary: 'Truyền SI & kiểm tra Draft B/L.', potentialRisks: ['Discrepancy L/C ($75–$120/lỗi)'], commonMistakes: ['Nhân đơn giá với Gross Weight thay vì Net Weight'], relatedLessonSlug: 'incoterms-2020-mastery', shipmentStatusText: 'Đang lập CI & P/L chuẩn L/C', costImpactUsd: 0, durationHint: '3 giờ' },
      { laneIdx: 3, colIdx: 3, id: 'doc_4', stepNumber: 4, titleVi: 'SI, SOLAS VGM & Draft B/L', department: 'Carrier Desk', responsibleParty: 'Carrier Docs', primaryFlow: 'INFORMATION', linkedSection: 'SI & Draft B/L', stationKind: 'vessel', inputs: ['CI, P/L, phiếu cân container'], requiredActions: ['Kiểm tra điều khoản cước trên B/L theo Incoterms', 'Kiểm tra mã cảng UN/LOCODE đi → đến'], outputs: ['Original B/L (3/3)'], documents: ['Shipping Instruction', 'Bill of Lading (3/3)'], nextStepSummary: 'Xin cấp C/O ưu đãi.', potentialRisks: ['Ghi nhầm điều khoản cước'], commonMistakes: ['Quên ghi On-Board date đúng hạn L/C'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đang phát hành Draft B/L', costImpactUsd: 0, durationHint: '4 giờ' },
      { laneIdx: 4, colIdx: 4, id: 'doc_5', stepNumber: 5, titleVi: 'Thông quan & Chứng nhận Xuất xứ C/O', department: 'Customs & MOIT', responsibleParty: 'Compliance Team', primaryFlow: 'INFORMATION', linkedSection: 'C/O & EVFTA', stationKind: 'customs', inputs: ['Tờ khai XK, CI, P/L, B/L'], requiredActions: ['Khai báo xuất xứ hàng hóa', 'Nộp hồ sơ eCoSys xin C/O ưu đãi phù hợp'], outputs: ['C/O Certificate'], documents: ['C/O Certificate', 'Tờ khai xuất khẩu'], nextStepSummary: 'Xuất trình bộ chứng từ tới Ngân hàng.', potentialRisks: ['C/O lệch HS code hoặc ngày hóa đơn'], commonMistakes: ['Chọn nhầm mẫu C/O cho tuyến xuất khẩu'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Đang làm thủ tục thông quan & C/O', costImpactUsd: 0, durationHint: '1 ngày' },
      { laneIdx: 5, colIdx: 5, id: 'doc_6', stepNumber: 6, titleVi: 'Xuất trình L/C & Thanh toán', department: 'L/C Bank', responsibleParty: 'Trade Finance', primaryFlow: 'FINANCIAL', inputs: ['Full Set B/L, CI, P/L, EUR.1, Insurance ICC(C)'], requiredActions: ['Kiểm tra tuân thủ nghiêm ngặt (UCP 600)', 'Giải ngân USD 75,600'], outputs: ['Payment Settlement'], documents: ['L/C Negotiation Advice'], nextStepSummary: 'Hoàn tất thương vụ.', potentialRisks: ['Bất hợp lệ chứng từ bị ngân hàng trừ phí'], commonMistakes: ['Trễ hạn xuất trình 21 ngày sau On-board'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Ngân hàng chấp nhận thanh toán $75,600', costImpactUsd: 0, durationHint: '5 ngày' },
    ],
    docLanes.map((l) => l.id)
  ),
  edges: [
    edge('de_1', 'doc_1', 'doc_2', 'FINANCIAL', 'L/C Opened'),
    edge('de_2', 'doc_2', 'doc_3', 'INFORMATION', 'Tally NW/GW'),
    edge('de_3', 'doc_3', 'doc_4', 'INFORMATION', 'CI/P/L + SI'),
    edge('de_4', 'doc_4', 'doc_5', 'INFORMATION', 'B/L Final'),
    edge('de_5', 'doc_5', 'doc_6', 'INFORMATION', 'Full Set Docs'),
    edge('de_f', 'doc_1', 'doc_6', 'FINANCIAL', 'Cam kết $75,600'),
  ],
  incidents: [
    {
      id: 'inc_doc_disc',
      atNodeId: 'doc_4',
      severity: 'CRITICAL',
      titleVi: 'Draft B/L in sai Freight Term thành "Freight Collect" & lệch Consignee',
      causeVi: 'Hãng tàu áp mặc định Freight Collect dù hợp đồng bán giá CIF Hamburg yêu cầu Freight Prepaid.',
      evidence: [
        { label: 'L/C Yêu cầu', value: 'Freight Prepaid · To Order of Deutsche Handelsbank AG' },
        { label: 'Draft B/L', value: 'Freight Collect · To Order of Deutsche Bank' },
      ],
      options: [
        {
          id: 'doc_opt_a',
          labelVi: 'Gửi ngay yêu cầu tu chỉnh Draft B/L trước khi in bản gốc, đồng bộ tuyệt đối với L/C.',
          branchTag: 'FIXED_BL',
          quality: 'OPTIMAL',
          consequenceVi: 'Miễn phí sửa Draft trước khi phát hành, đảm bảo bộ chứng từ sạch (Clean Presentation) theo UCP 600.',
          costDeltaUsd: 0,
          etdDeltaDays: 0,
          etaDeltaDays: 0,
          lcCompliance: 'PASS',
          customerSatisfactionDelta: 8,
          riskLevel: 'LOW',
          score: 100,
        },
        {
          id: 'doc_opt_b',
          labelVi: 'Cứ để nguyên phát hành Original B/L rồi gửi ngân hàng thương lượng.',
          branchTag: 'DISC_BL',
          quality: 'NEGATIVE',
          consequenceVi: 'Ngân hàng từ chối thanh toán do 2 lỗi bất hợp lệ! Tốn phí sửa B/L ($120) + phí Discrepancy ($100) và trễ dòng tiền.',
          costDeltaUsd: 220,
          etdDeltaDays: 0,
          etaDeltaDays: 3,
          lcCompliance: 'VIOLATED',
          customerSatisfactionDelta: -35,
          riskLevel: 'HIGH',
          score: 15,
        },
      ],
    },
  ],
  fieldHelps: {
    ci_total_value: {
      purpose: 'Xác nhận tổng giá trị thanh toán của hợp đồng xuất khẩu trên Commercial Invoice.',
      whyImportant: 'Cơ sở mở L/C, khai báo trị giá hải quan và quyết toán doanh thu.',
      example: '300 bao × 60 kg Net = 18,000 kg × $4.20 = $75,600.',
      commonMistake: 'Nhầm lẫn lấy Gross Weight (18,300 kg) để tính tiền hàng.',
      linkedDoc: 'Commercial Invoice & Sales Contract',
    },
    bl_vgm: {
      purpose: 'Khai khối lượng toàn bộ container có hàng theo công ước an toàn hàng hải.',
      whyImportant: 'Đảm bảo cân bằng trọng tâm tàu container.',
      example: 'Gross cargo (18,300 kg) + Tare 20\'GP (2,200 kg) = 20,500 kg.',
      commonMistake: 'Quên cộng vỏ bao hoặc Tare container.',
      linkedDoc: 'SOLAS VGM Declaration',
    },
    co_form: {
      purpose: 'Chọn đúng mẫu Giấy chứng nhận xuất xứ để người mua hưởng ưu đãi thuế nhập khẩu.',
      whyImportant: 'Sai mẫu C/O khiến đối tác EU mất toàn bộ ưu đãi thuế quan EVFTA.',
      example: 'Việt Nam → Đức (EU) = Form EUR.1.',
      commonMistake: 'Chọn Form D (ASEAN) hoặc Form E (Trung Quốc).',
      linkedDoc: 'C/O Form EUR.1 (EVFTA)',
    },
  },
  workedExample: {
    titleVi: 'Ví dụ minh họa: Tính GW, VGM & Invoice cho lô 200 bao tiêu (FOB)',
    contextVi: 'Lô mẫu 200 bao × 50 kg Net (vỏ 0.5 kg), Tare 20\'GP 2,200 kg, giá $6.00/kg Net.',
    steps: [
      { step: 1, fieldLabel: 'Invoice Total', sampleInput: '$60,000', reasoningVi: '200 × 50 kg Net = 10,000 kg × $6.00.' },
      { step: 2, fieldLabel: 'Gross Weight', sampleInput: '10,100 kg', reasoningVi: '10,000 + (200 × 0.5 kg vỏ bao).' },
      { step: 3, fieldLabel: 'SOLAS VGM', sampleInput: '12,300 kg', reasoningVi: '10,100 + 2,200 kg Tare container.' },
      { step: 4, fieldLabel: 'B/L Freight Term', sampleInput: 'Freight Collect', reasoningVi: 'Vì điều kiện FOB người mua trả cước chính.' },
    ],
    disclaimerVi: 'Dữ liệu lô hạt tiêu mẫu độc lập, không lộ đáp án lô cà phê Hamburg của bạn.',
  },
};

// ============================================================
// 3. LAB-QUO-01 — FREIGHT QUOTATION
// ============================================================
const quoLanes = [
  { id: 'rfq', label: 'Customer RFQ', department: 'Khách hàng', color: '#0e7490' },
  { id: 'sales', label: 'Sales Desk', department: 'Kinh doanh', color: '#0d9488' },
  { id: 'pricing', label: 'Pricing & Tariff', department: 'Định giá', color: '#2563eb' },
  { id: 'carrier', label: 'Consol / Airline', department: 'Hãng vận chuyển', color: '#0369a1' },
  { id: 'fin', label: 'Finance / Margin', department: 'Tài chính', color: '#d97706' },
];

const QUO_SCENARIO: SimulationScenario = {
  id: 'freight-quotation-lab',
  code: 'LAB-QUO-01',
  type: 'LAB',
  worldScene: 'OCEAN_EXPORT',
  titleVi: 'Quy trình Báo giá Kép: Sea LCL & Air Express Sample',
  subtitleVi: 'Phân tích kích thước thực tế → Tính CBM, W/M, Air Chargeable Weight & chốt báo giá.',
  telemetry: {
    shipmentId: 'LM-QUO-2606-211',
    shipper: 'Saigon Garment Co., Ltd.',
    consignee: 'SIN Buyer & NRT Lab',
    origin: 'TP.HCM (SGN)',
    destination: 'Singapore (SIN) & Tokyo (NRT)',
    commodity: 'Dệt may LCL + Mẫu Air',
    grossWeight: '2,640 kg + 72 kg',
    cbm: '14.4 CBM (LCL)',
    container: 'LCL Consol + Air Cargo',
    incoterms: 'CFR / CPT Quotation',
    baseEtd: '20/06/2027',
    baseEta: '24/06/2027',
    deadlines: 'Validity báo giá: 7 ngày',
    baseCostUsd: 796,
  },
  lanes: quoLanes,
  nodes: makeChain(
    'quo',
    [
      { laneIdx: 0, colIdx: 0, id: 'quo_1', stepNumber: 1, titleVi: 'Khách gửi RFQ 2 lô', department: 'Customer', responsibleParty: 'Purchasing Team', primaryFlow: 'INFORMATION', inputs: ['120 thùng LCL + 8 thùng Air'], requiredActions: ['Cung cấp số kiện, L×W×H cm, trọng lượng'], outputs: ['RFQ Sheet'], documents: ['RFQ Email'], nextStepSummary: 'Sales kiểm tra đủ thông tin 5W1H.', potentialRisks: ['Thiếu kích thước đóng pallet'], commonMistakes: ['Báo giá khi chưa rõ cân nặng/kích thước'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Nhận RFQ Sea LCL & Air', costImpactUsd: 0, durationHint: '1 giờ' },
      { laneIdx: 1, colIdx: 1, id: 'quo_2', stepNumber: 2, titleVi: 'Phân loại Mode & Tính CBM/VW', department: 'Sales Desk', responsibleParty: 'Sales Exec', primaryFlow: 'INFORMATION', linkedSection: 'Lô A – Sea LCL', stationKind: 'weighbridge', inputs: ['Kích thước cm từng thùng'], requiredActions: ['Đổi cm→m để tính tổng CBM và tấn (MT)', 'Tính Air Volumetric Weight theo hệ số IATA'], outputs: ['Cargo Metric Sheet'], documents: ['CBM/CW Worksheet'], nextStepSummary: 'Pricing áp biểu cước W/M & TACT.', potentialRisks: ['Nhầm hệ số chia 5,000 (Express) với 6,000 (IATA Cargo)'], commonMistakes: ['Chỉ dùng GW mà quên so sánh với VW'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang đo lường CBM & trọng lượng thể tích', costImpactUsd: 0, durationHint: '1 giờ' },
      { laneIdx: 2, colIdx: 2, id: 'quo_3', stepNumber: 3, titleVi: 'Tra Biểu cước & Breakpoint Hàng không', department: 'Pricing', responsibleParty: 'Pricing Specialist', primaryFlow: 'FINANCIAL', linkedSection: 'Lô B – Air Cargo', stationKind: 'airport', inputs: ['Revenue Ton LCL & Air CW'], requiredActions: ['Áp biểu cước LCL + Local Charges', 'Chọn bậc giá tối ưu theo bảng TACT'], outputs: ['Buying Cost Breakdown'], documents: ['Carrier Tariff', 'TACT Sheet'], nextStepSummary: 'Xác nhận chỗ với Consol & Airline.', potentialRisks: ['Áp sai bậc giá Normal thay vì bậc trọng lượng tối ưu'], commonMistakes: ['Quên cộng Local Charges tại cảng xuất'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang áp biểu cước W/M & Breakpoint', costImpactUsd: 796, durationHint: '2 giờ' },
      { laneIdx: 3, colIdx: 3, id: 'quo_4', stepNumber: 4, titleVi: 'Xác nhận Space & Phụ phí', department: 'Consol/Airline', responsibleParty: 'Carrier Rep', primaryFlow: 'PHYSICAL', inputs: ['Booking Forecast'], requiredActions: ['Kiểm tra FSC/SSC & lịch cắt hàng CFS'], outputs: ['Rate Confirmation'], documents: ['Spot Rate Sheet'], nextStepSummary: 'Trình Finance/Sales chốt báo giá.', potentialRisks: ['Tăng phụ phí nhiên liệu (FSC) cuối tháng'], commonMistakes: ['Không ghi rõ hiệu lực Validity trên báo giá'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đã khóa giá & space', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 4, colIdx: 4, id: 'quo_5', stepNumber: 5, titleVi: 'Phát hành Quotation & Theo dõi', department: 'Finance/Sales', responsibleParty: 'Sales Manager', primaryFlow: 'FINANCIAL', inputs: ['Buying Cost + Markup'], requiredActions: ['Gửi báo giá ghi rõ Included/Excluded & Free Time'], outputs: ['Final Customer Quote'], documents: ['Official Quotation PDF'], nextStepSummary: 'Chờ khách xác nhận PO.', potentialRisks: ['Khách khiếu nại phụ phí không liệt kê rõ'], commonMistakes: ['Ghi giá "All-in" mập mờ'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đã gửi báo giá tới khách hàng', costImpactUsd: 0, durationHint: '1 giờ' },
    ],
    quoLanes.map((l) => l.id)
  ),
  edges: [
    edge('qe_1', 'quo_1', 'quo_2', 'INFORMATION', 'RFQ'),
    edge('qe_2', 'quo_2', 'quo_3', 'INFORMATION', '14.4 CBM / 120kg'),
    edge('qe_3', 'quo_3', 'quo_4', 'FINANCIAL', 'Tariff'),
    edge('qe_4', 'quo_4', 'quo_5', 'FINANCIAL', 'Confirmed Rate'),
    edge('qe_p', 'quo_1', 'quo_4', 'PHYSICAL', 'Kế hoạch giao CFS'),
  ],
  incidents: [
    {
      id: 'inc_quo_dim',
      atNodeId: 'quo_2',
      severity: 'WARNING',
      titleVi: 'Kho đo lại kích thước Lô Air tăng thêm +10 cm chiều cao mỗi thùng',
      causeVi: 'Khách đóng thêm xốp chống sốc làm VW tăng mạnh, cần kiểm tra lại Chargeable Weight để tránh lỗ cước.',
      evidence: [
        { label: 'Chênh lệch dự kiến', value: 'VW tăng ~+27 kg CW' },
        { label: 'Ảnh hưởng chi phí', value: '+$84 Base Freight' },
      ],
      options: [
        { id: 'q_a', labelVi: 'Cập nhật lại báo giá theo CW thực tế tại kho & ghi chú "Subject to final dim-weight at TCS".', branchTag: 'REQUOTED', quality: 'OPTIMAL', consequenceVi: 'Minh bạch, bảo toàn biên lợi nhuận và tránh tranh chấp hóa đơn.', costDeltaUsd: 84, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 4, riskLevel: 'LOW', score: 100 },
        { id: 'q_b', labelVi: 'Giữ nguyên giá cũ và chấp nhận tự bù lỗ cước phát sinh.', branchTag: 'ABSORB', quality: 'NEGATIVE', consequenceVi: 'Mất lợi nhuận lô hàng và tạo tiền lệ xấu cho các đơn sau.', costDeltaUsd: 84, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 2, riskLevel: 'MEDIUM', score: 40 },
      ],
    },
  ],
  workedExample: {
    titleVi: 'Ví dụ: Tính nhanh LCL W/M cho 10 thùng (1×1×0.5m, 80kg/thùng)',
    contextVi: 'Mẫu tính tách biệt hoàn toàn với lô Singapore/Tokyo của bạn.',
    steps: [
      { step: 1, fieldLabel: 'Thể tích (CBM)', sampleInput: '5.0 CBM', reasoningVi: '10 × (1 × 1 × 0.5) = 5.0 m³.' },
      { step: 2, fieldLabel: 'Trọng lượng (MT)', sampleInput: '0.8 MT', reasoningVi: '10 × 80 kg = 800 kg = 0.8 MT.' },
      { step: 3, fieldLabel: 'Revenue Ton (RT)', sampleInput: '5.0 RT', reasoningVi: 'Chọn max(5.0 CBM, 0.8 MT) = 5.0 RT.' },
    ],
    disclaimerVi: 'Dữ liệu minh họa độc lập để nắm vững quy tắc W/M.',
  },
};

// ============================================================
// 4. LAB-AIR-01 — AIR FREIGHT & IATA DGR
// ============================================================
const airLanes = [
  { id: 'shipper', label: 'Shipper', department: 'Xuất khẩu', color: '#0e7490' },
  { id: 'agent', label: 'Air Cargo Agent', department: 'Forwarder', color: '#0d9488' },
  { id: 'dgr', label: 'DG Compliance', department: 'IATA DGR', color: '#dc2626' },
  { id: 'terminal', label: 'TCS / SCSC Terminal', department: 'Kho hàng không', color: '#2563eb' },
  { id: 'airline', label: 'Airline / Flight', department: 'Hãng bay', color: '#0369a1' },
  { id: 'pod', label: 'Dest Agent / Consignee', department: 'Sân bay đích', color: '#d97706' },
];

const AIR_SCENARIO: SimulationScenario = {
  id: 'air-freight-ops-lab',
  code: 'LAB-AIR-01',
  type: 'LAB',
  worldScene: 'AIR_CARGO',
  titleVi: 'Vận hành Hàng không Pin Lithium (SGN → FRA)',
  subtitleVi: 'Kiểm soát IATA DGR Class 9, tối ưu Breakpoint Q45/Q100 và phát hành HAWB/MAWB.',
  telemetry: {
    shipmentId: 'LM-AIR-2606-508',
    shipper: 'VN Electronics JSC',
    consignee: 'EuroTech GmbH',
    origin: 'Tân Sơn Nhất (SGN)',
    destination: 'Frankfurt (FRA)',
    commodity: 'Module điện tử + Pin Lithium (Class 9)',
    grossWeight: '42.0 kg',
    cbm: '0.384 CBM (VW 64 kg)',
    container: '6 cartons · 40×40×40 cm',
    incoterms: 'CPT Frankfurt',
    baseEtd: '19/06/2027',
    baseEta: '21/06/2027',
    deadlines: 'Cut-off kho TCS: ETD -6 giờ',
    baseCostUsd: 342,
  },
  lanes: airLanes,
  nodes: makeChain(
    'air',
    [
      { laneIdx: 0, colIdx: 0, id: 'air_1', stepNumber: 1, titleVi: 'Booking & Khai MSDS', department: 'Shipper', responsibleParty: 'Export Tech', primaryFlow: 'INFORMATION', inputs: ['6 kiện 40×40×40 cm', 'MSDS + UN 38.3'], requiredActions: ['Khai báo pin Lithium lắp rời (UN3480)', 'Gửi GW 42 kg'], outputs: ['Air Booking Info'], documents: ['MSDS', 'UN 38.3 Test Summary'], nextStepSummary: 'Agent tính Chargeable Weight.', potentialRisks: ['Khai sót pin nguy hiểm bị phạt nặng'], commonMistakes: ['Không đính kèm UN 38.3'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Tiếp nhận booking hàng pin', costImpactUsd: 0, durationHint: '1 giờ' },
      { laneIdx: 1, colIdx: 1, id: 'air_2', stepNumber: 2, titleVi: 'Tính CW & Tối ưu Breakpoint', department: 'Air Agent', responsibleParty: 'Air Pricing', primaryFlow: 'FINANCIAL', linkedSection: 'Trọng lượng', stationKind: 'weighbridge', inputs: ['Kích thước & cân nặng 6 kiện'], requiredActions: ['Tính GW, VW (÷6,000) và chọn CW', 'So sánh bậc giá Q45 vs Q100'], outputs: ['Optimized Air Rate'], documents: ['Rate Worksheet'], nextStepSummary: 'Kiểm tra chuẩn IATA DGR.', potentialRisks: ['Tính sai hệ số 6,000'], commonMistakes: ['Nâng bậc Q100 khi tổng tiền cao hơn Q45'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang tính Chargeable Weight & bậc giá', costImpactUsd: 342, durationHint: '1 giờ' },
      { laneIdx: 2, colIdx: 2, id: 'air_3', stepNumber: 3, titleVi: 'DG Acceptance & Shipper Decl.', department: 'DG Compliance', responsibleParty: 'DGR Specialist', primaryFlow: 'INFORMATION', linkedSection: 'Hàng nguy hiểm (DGR)', stationKind: 'customs', inputs: ['Hồ sơ pin Lithium UN3480'], requiredActions: ['Phân loại đúng nhóm hàng nguy hiểm (Class)', 'Dán nhãn & lập DGD'], outputs: ['DG Clearance'], documents: ['DGD (Shipper Declaration)', 'DG Hazard Label'], nextStepSummary: 'Giao hàng vào kho hàng không TCS.', potentialRisks: ['Từ chối nhận hàng tại cửa kho'], commonMistakes: ['Đóng sai chuẩn bao bì PI965'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang kiểm duyệt chuẩn IATA DGR', costImpactUsd: 0, durationHint: '3 giờ' },
      { laneIdx: 3, colIdx: 3, id: 'air_4', stepNumber: 4, titleVi: 'Soi chiếu X-Ray & Build-up ULD', department: 'Airport Terminal', responsibleParty: 'TCS/SCSC', primaryFlow: 'PHYSICAL', linkedSection: 'Chứng từ AWB', stationKind: 'airport', inputs: ['6 kiện + Tờ khai thông quan'], requiredActions: ['Cân thực tế, soi chiếu an ninh', 'Xếp lên pallet ULD & phát hành vận đơn'], outputs: ['Cargo Acceptance Slip'], documents: ['HAWB', 'MAWB', 'Security Screening'], nextStepSummary: 'Chất xếp lên khoang máy bay.', potentialRisks: ['Không qua máy soi do pin sai quy cách'], commonMistakes: ['Nhầm HAWB với MAWB'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang soi chiếu an ninh tại kho hàng không', costImpactUsd: 0, durationHint: '4 giờ', isPhysicalMarker: true },
      { laneIdx: 4, colIdx: 4, id: 'air_5', stepNumber: 5, titleVi: 'Vận chuyển Chuyến bay SGN→FRA', department: 'Airline', responsibleParty: 'Flight Ops', primaryFlow: 'PHYSICAL', inputs: ['MAWB Manifest'], requiredActions: ['Thực hiện chuyến bay Freighter', 'Cập nhật FFM/FSU tracking'], outputs: ['Flight Arrival'], documents: ['Master AWB (MAWB)'], nextStepSummary: 'Bàn giao đại lý Frankfurt.', potentialRisks: ['Chậm nối chuyến'], commonMistakes: ['Không theo dõi trạng thái FSU'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Đang bay SGN → FRA', costImpactUsd: 0, durationHint: '14 giờ', isPhysicalMarker: true },
      { laneIdx: 5, colIdx: 5, id: 'air_6', stepNumber: 6, titleVi: 'Arrival Notice & Giao hàng Đích', department: 'Dest Agent', responsibleParty: 'FRA Agent', primaryFlow: 'FINANCIAL', inputs: ['HAWB + MAWB'], requiredActions: ['Thông quan nhập khẩu Đức', 'Thu Local Charges & Giao kho'], outputs: ['Air POD'], documents: ['Arrival Notice', 'POD'], nextStepSummary: 'Đóng lô hàng.', potentialRisks: ['Phí lưu kho hàng không (rất đắt theo ngày)'], commonMistakes: ['Không ưu tiên giải phóng trong 24–48h free time'], relatedLessonSlug: 'air-cargo-awb-pricing', shipmentStatusText: 'Giao thành công tại Frankfurt!', costImpactUsd: 0, durationHint: '1 ngày' },
    ],
    airLanes.map((l) => l.id)
  ),
  edges: [
    edge('ae_1', 'air_1', 'air_2', 'INFORMATION', 'Dims + MSDS'),
    edge('ae_2', 'air_2', 'air_3', 'FINANCIAL', 'Q45 Confirmed'),
    edge('ae_3', 'air_3', 'air_4', 'INFORMATION', 'DGD OK'),
    edge('ae_4', 'air_4', 'air_5', 'PHYSICAL', 'Build-up ULD'),
    edge('ae_5', 'air_5', 'air_6', 'PHYSICAL', 'Flight SGN-FRA'),
  ],
  incidents: [
    {
      id: 'inc_air_un383',
      atNodeId: 'air_3',
      severity: 'CRITICAL',
      titleVi: 'Kho TCS từ chối tiếp nhận: Thiếu báo cáo UN 38.3 Test Summary',
      causeVi: 'Nhà máy chỉ gửi MSDS cũ mà thiếu bản tóm tắt thử nghiệm pin Lithium UN 38.3 theo IATA DGR.',
      evidence: [
        { label: 'Chuyến bay', value: 'Cargo Freighter 22:00 tối nay' },
        { label: 'Chi phí đổi chuyến', value: '+$120 lưu kho & rebook' },
      ],
      options: [
        { id: 'aa', labelVi: 'Liên hệ khẩn nhà sản xuất pin cấp UN 38.3 bản ký xác nhận trước cut-off & kiểm tra nhãn Class 9.', branchTag: 'DG_FIXED', quality: 'OPTIMAL', consequenceVi: 'Qua kiểm tra DGR hợp lệ, kịp chuyến bay Freighter không bị phạt.', costDeltaUsd: 0, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 5, riskLevel: 'LOW', score: 100 },
        { id: 'ab', labelVi: 'Xóa mô tả pin Lithium khỏi AWB để gửi như hàng thường (General Cargo).', branchTag: 'DG_VIOLATION', quality: 'NEGATIVE', consequenceVi: 'Hành vi nguy hiểm nghiêm trọng, vi phạm IATA DGR! Hàng bị tịch thu, phạt nặng và hãng bay cấm vận chuyển.', costDeltaUsd: 2500, etdDeltaDays: 7, etaDeltaDays: 7, lcCompliance: 'VIOLATED', customerSatisfactionDelta: -50, riskLevel: 'CRITICAL', score: 0 },
      ],
    },
  ],
};

// ============================================================
// 5. LAB-CUS-01 — CUSTOMS CLEARANCE (SIMULATION)
// ============================================================
const cusLanes = [
  { id: 'imp', label: 'Importer', department: 'Nhập khẩu', color: '#0e7490' },
  { id: 'broker', label: 'Customs Broker', department: 'Đại lý HQ', color: '#0d9488' },
  { id: 'vnaccs', label: 'VNACCS Training', department: 'Hệ thống giả lập', color: '#2563eb' },
  { id: 'customs', label: 'Cục Hải quan (QĐ 382)', department: 'Cơ quan HQ', color: '#7c3aed' },
  { id: 'bank', label: 'Bank / Port Terminal', department: 'Thuế & Cảng', color: '#d97706' },
];

const CUS_SCENARIO: SimulationScenario = {
  id: 'customs-clearance-lab',
  code: 'LAB-CUS-01',
  type: 'LAB',
  worldScene: 'CUSTOMS',
  titleVi: 'Thông quan Hải quan & Phân luồng Mô phỏng (JP → VNHPH)',
  subtitleVi: 'MÔ PHỎNG ĐÀO TẠO — Không kết nối VNACCS thật. Minh họa CIF Valuation, C/O CPTPP & Phân luồng.',
  telemetry: {
    shipmentId: 'LM-CUS-2606-302',
    shipper: 'Osaka Pump Tech KK',
    consignee: 'IndusVN Manufacturing',
    origin: 'Osaka (JPOSA)',
    destination: 'Hải Phòng (VNHPH)',
    commodity: '20 Máy bơm ly tâm (HS 8413.70)',
    grossWeight: '4,800 kg',
    cbm: '12.5 CBM',
    container: 'LCL / 20\'GP',
    incoterms: 'FOB Osaka (+$1,500 O/F +$100 Ins)',
    baseEtd: '08/06/2027',
    baseEta: '18/06/2027',
    deadlines: 'Khai trước ngày thứ 30 kể từ ngày cập cảng',
    baseCostUsd: 21600,
  },
  lanes: cusLanes,
  nodes: makeChain(
    'cus',
    [
      { laneIdx: 0, colIdx: 0, id: 'cus_1', stepNumber: 1, titleVi: 'Bàn giao Bộ Hồ sơ NK', department: 'Importer', responsibleParty: 'Import Staff', primaryFlow: 'INFORMATION', inputs: ['CI FOB $20,000, O/F $1,500, Ins $100'], requiredActions: ['Kiểm tra C/O CPTPP bản gốc'], outputs: ['Dossier Ready'], documents: ['CI', 'P/L', 'B/L', 'C/O CPTPP'], nextStepSummary: 'Broker áp mã HS & tính trị giá CIF.', potentialRisks: ['Thiếu chứng từ cước/bảo hiểm'], commonMistakes: ['Bỏ sót chi phí bảo hiểm khỏi trị giá tính thuế'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Tiếp nhận hồ sơ nhập khẩu', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 1, colIdx: 1, id: 'cus_2', stepNumber: 2, titleVi: 'Áp mã HS & Tính CIF / Thuế', department: 'Customs Broker', responsibleParty: 'Declarant', primaryFlow: 'FINANCIAL', linkedSection: 'Trị giá Hải quan', stationKind: 'office', inputs: ['Dossier + Tỷ giá 25,000'], requiredActions: ['Xác định trị giá tính thuế CIF', 'Tính thuế NK & VAT theo MFN và C/O ưu đãi'], outputs: ['Draft Declaration'], documents: ['Bảng tính Thuế NK/VAT'], nextStepSummary: 'Truyền tờ khai giả lập.', potentialRisks: ['Áp sai HS 8413.70'], commonMistakes: ['Tính VAT trước khi cộng Thuế NK'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Đang xác định trị giá tính thuế CIF', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 2, colIdx: 2, id: 'cus_3', stepNumber: 3, titleVi: 'Truyền Tờ khai & Phân luồng', department: 'VNACCS (Sim)', responsibleParty: 'System Engine', primaryFlow: 'INFORMATION', linkedSection: 'Tính Thuế (Không C/O)', stationKind: 'office', inputs: ['Draft Declaration'], requiredActions: ['Truyền tờ khai & nhận mã phân luồng'], outputs: ['Số tờ khai & Mã luồng'], documents: ['Tờ khai NK (Giả lập)'], nextStepSummary: 'Chuyển cơ quan Hải quan kiểm tra.', potentialRisks: ['Sai định dạng C/O bị chuyển luồng Đỏ'], commonMistakes: ['Nhầm tên cơ quan sau 01/03/2025'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Phân LUỒNG VÀNG — Chờ kiểm tra hồ sơ', costImpactUsd: 0, durationHint: '30 phút' },
      { laneIdx: 3, colIdx: 3, id: 'cus_4', stepNumber: 4, titleVi: 'Kiểm tra Hồ sơ (Luồng Vàng)', department: 'Cơ quan Hải quan', responsibleParty: 'Công chức HQ (Mô phỏng)', primaryFlow: 'INFORMATION', linkedSection: 'Xử lý Phân luồng', stationKind: 'customs', inputs: ['Hồ sơ điện tử đính kèm'], requiredActions: ['Đối chiếu CI/P/L/B/L/C/O', 'Kiểm tra xuất xứ CPTPP'], outputs: ['Chấp nhận hồ sơ / Thông quan'], documents: ['Thông báo kết quả KT'], nextStepSummary: 'Nộp thuế vào Kho bạc/Ngân hàng.', potentialRisks: ['Nghi vấn trị giá thấp hoặc bác C/O'], commonMistakes: ['Nộp thiếu catalogue kỹ thuật'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Đang kiểm tra chi tiết hồ sơ chứng từ', costImpactUsd: 0, durationHint: '4 giờ' },
      { laneIdx: 4, colIdx: 4, id: 'cus_5', stepNumber: 5, titleVi: 'Nộp Thuế & Lấy hàng qua cổng', department: 'Bank & Port', responsibleParty: 'Finance & Drayage', primaryFlow: 'PHYSICAL', inputs: ['Quyết định thông quan', 'Giấy nộp thuế'], requiredActions: ['Nộp VAT (hoặc NK+VAT nếu không C/O)', 'Quét mã vạch qua cổng cảng'], outputs: ['Hàng rời cảng'], documents: ['Biên lai thuế', 'Phiếu xuất bãi'], nextStepSummary: 'Đưa máy bơm về nhà máy.', potentialRisks: ['Phí lưu bãi cảng nếu chậm nộp thuế'], commonMistakes: ['Quên thanh toán trước giờ cut-off xe ra'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Thông quan & rời cảng Hải Phòng!', costImpactUsd: 0, durationHint: '4 giờ', isPhysicalMarker: true },
    ],
    cusLanes.map((l) => l.id)
  ),
  edges: [
    edge('ce_1', 'cus_1', 'cus_2', 'INFORMATION', 'Dossier'),
    edge('ce_2', 'cus_2', 'cus_3', 'FINANCIAL', 'CIF 540tr'),
    edge('ce_3', 'cus_3', 'cus_4', 'INFORMATION', 'Luồng Vàng'),
    edge('ce_4', 'cus_4', 'cus_5', 'FINANCIAL', 'Nộp thuế'),
  ],
  incidents: [
    {
      id: 'inc_cus_red',
      atNodeId: 'cus_4',
      severity: 'CRITICAL',
      titleVi: 'Tờ khai chuyển đột xuất sang Luồng Đỏ (Kiểm hóa thực tế)',
      causeVi: 'Công chức phát hiện mô tả model trên Invoice chưa ghi rõ công suất kW so với catalogue.',
      evidence: [
        { label: 'Chế độ kiểm tra', value: 'Kiểm hóa thực tế 10%' },
        { label: 'Chi phí nâng hạ/bốc xếp', value: '+$180' },
      ],
      options: [
        { id: 'cu_a', labelVi: 'Phối hợp mở container kiểm hóa thực tế, bổ sung catalogue gốc & giải trình thông số kỹ thuật minh bạch.', branchTag: 'RED_CLEAR', quality: 'OPTIMAL', consequenceVi: 'Thông quan hợp pháp sau 1 ngày, giữ nguyên ưu đãi thuế CPTPP.', costDeltaUsd: 180, etdDeltaDays: 0, etaDeltaDays: 1, lcCompliance: 'PASS', customerSatisfactionDelta: 5, riskLevel: 'LOW', score: 100 },
        { id: 'cu_b', labelVi: 'Trì hoãn phối hợp kiểm hóa nhiều ngày để chờ đổi chứng từ từ Nhật.', branchTag: 'RED_DELAY', quality: 'NEGATIVE', consequenceVi: 'Phát sinh phí lưu bãi cảng, lưu container DEM cao gấp nhiều lần chi phí kiểm hóa!', costDeltaUsd: 780, etdDeltaDays: 0, etaDeltaDays: 6, lcCompliance: 'AT_RISK', customerSatisfactionDelta: -30, riskLevel: 'HIGH', score: 30 },
      ],
    },
  ],
};

// ============================================================
// 6. LAB-WMS-01 — WAREHOUSE MANAGEMENT
// ============================================================
const wmsLanes = [
  { id: 'recv', label: 'Inbound / Receiving', department: 'Cửa nhập', color: '#0e7490' },
  { id: 'qc', label: 'QC & OS&D Hold', department: 'Kiểm phẩm', color: '#dc2626' },
  { id: 'put', label: 'WMS Put-away', department: 'Nhập kệ', color: '#2563eb' },
  { id: 'store', label: 'Storage & Cycle Count', department: 'Lưu kho', color: '#0d9488' },
  { id: 'pick', label: 'FEFO Pick & Pack', department: 'Lấy hàng', color: '#d97706' },
  { id: 'out', label: 'Outbound Dispatch', department: 'Xuất kho', color: '#0369a1' },
];

const WMS_SCENARIO: SimulationScenario = {
  id: 'warehouse-wms-lab',
  code: 'LAB-WMS-01',
  type: 'LAB',
  worldScene: 'WAREHOUSE',
  titleVi: 'Chuỗi Vận hành Kho WMS: Receiving → Put-away → FEFO → Dispatch',
  subtitleVi: 'Kiểm soát hàng lỗi OS&D, gán vị trí ABC/Cold Zone, xuất theo FEFO và kiểm kê IRA.',
  telemetry: {
    shipmentId: 'LM-WMS-2606-701',
    shipper: 'FMCG Supplier Network',
    consignee: 'Hệ thống Siêu thị Miền Nam',
    origin: 'Inbound Dock 03',
    destination: 'Dispatch Dock 01',
    commodity: 'SKU-A01 / SKU-C09 (Cold) / SKU-B12',
    grossWeight: '850 thùng ASN',
    cbm: '28 Pallet',
    container: 'Ambient & Cold Room (2–6°C)',
    incoterms: 'WMS 5S · FEFO',
    baseEtd: '08:00 Shift A',
    baseEta: '16:30 Shift B',
    deadlines: 'KPI IRA Target ≥ 98%',
    baseCostUsd: 420,
  },
  lanes: wmsLanes,
  nodes: makeChain(
    'wms',
    [
      { laneIdx: 0, colIdx: 0, id: 'wms_1', stepNumber: 1, titleVi: 'Receiving & Quét ASN', department: 'Receiving', responsibleParty: 'Dock Clerk', primaryFlow: 'PHYSICAL', inputs: ['ASN 500 A01 / 200 C09 / 150 B12'], requiredActions: ['Kiểm đếm thực tế', 'Phát hiện A01 thiếu 12 & hỏng 4'], outputs: ['GRN Tally'], documents: ['ASN', 'GRN'], nextStepSummary: 'Chuyển hàng lỗi sang khu QC/Hold.', potentialRisks: ['Nhập nhầm hàng móp vào tồn khả dụng'], commonMistakes: ['Ký nhận đủ theo ASN mà không đếm thực tế'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Thực nhận A01: 488 (4 hỏng)', costImpactUsd: 0, durationHint: '45 phút', isPhysicalMarker: true },
      { laneIdx: 1, colIdx: 1, id: 'wms_2', stepNumber: 2, titleVi: 'Tách khu Hold / OS&D', department: 'QC & Safety', responsibleParty: 'QC Inspector', primaryFlow: 'INFORMATION', linkedSection: 'Receiving & OS&D', stationKind: 'warehouse_wms', inputs: ['4 thùng hỏng + 12 thiếu'], requiredActions: ['Chuyển 4 thùng vào Quarantine', 'Lập biên bản OS&D đòi NCC bồi thường'], outputs: ['OS&D Report'], documents: ['OS&D Claim Report'], nextStepSummary: 'Put-away lượng hàng đạt chuẩn.', potentialRisks: ['Rò rỉ hàng hỏng sang khách hàng'], commonMistakes: ['Không khóa trạng thái Damaged trên WMS'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đang kiểm phẩm & tách hàng lỗi', costImpactUsd: 0, durationHint: '30 phút' },
      { laneIdx: 2, colIdx: 2, id: 'wms_3', stepNumber: 3, titleVi: 'Put-away ABC & Kho lạnh', department: 'WMS Put-away', responsibleParty: 'Forklift Operator', primaryFlow: 'PHYSICAL', linkedSection: 'Put-away Strategy', stationKind: 'warehouse_wms', inputs: ['SKU-A01 (Fast) · SKU-C09 (Cold)'], requiredActions: ['Gán vị trí kệ phù hợp tốc độ quay vòng & nhiệt độ', 'Quét barcode xác nhận Bin'], outputs: ['Confirmed Bin Map'], documents: ['RF Scan Log'], nextStepSummary: 'Lưu kho & kiểm kê định kỳ.', potentialRisks: ['Để hàng lạnh ngoài nhiệt độ thường'], commonMistakes: ['Bỏ qua bước quét mã barcode xác nhận Bin'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đang xếp hàng lên kệ theo chiến lược ABC/Cold', costImpactUsd: 0, durationHint: '1 giờ', isPhysicalMarker: true },
      { laneIdx: 3, colIdx: 3, id: 'wms_4', stepNumber: 4, titleVi: 'Cycle Count & Đo IRA', department: 'Inventory', responsibleParty: 'Inventory Controller', primaryFlow: 'INFORMATION', linkedSection: 'Cycle Count KPI', stationKind: 'office', inputs: ['95/100 SKU khớp hệ thống'], requiredActions: ['Đo tỷ lệ chính xác tồn kho IRA (%)', 'Truy vết 5 SKU lệch vị trí'], outputs: ['Cycle Count Report'], documents: ['IRA Audit Sheet'], nextStepSummary: 'Phát lệnh lấy hàng FEFO.', potentialRisks: ['Tồn kho ảo gây hủy đơn (Stockout)'], commonMistakes: ['Xóa tồn âm mà không tìm nguyên nhân gốc'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đang đối soát kết quả kiểm kê Cycle Count', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 4, colIdx: 4, id: 'wms_5', stepNumber: 5, titleVi: 'Picking (FEFO) & Packing', department: 'Fulfillment', responsibleParty: 'Picker Team', primaryFlow: 'PHYSICAL', linkedSection: 'Picking (FEFO)', stationKind: 'warehouse_wms', inputs: ['3 Lot C09: 2409/2411/2412'], requiredActions: ['Ưu tiên chọn Lot có hạn sử dụng gần nhất', 'Đóng pallet & dán Shipping Label'], outputs: ['Packed Pallets'], documents: ['Picking List', 'Packing Slip'], nextStepSummary: 'Bàn giao xe xuất kho.', potentialRisks: ['Picking nhầm Lot hạn xa gây hủy hàng cũ'], commonMistakes: ['Nhầm FIFO (nhập trước) với FEFO (hết hạn trước)'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đang lấy hàng xuất kho theo FEFO', costImpactUsd: 0, durationHint: '1 giờ', isPhysicalMarker: true },
      { laneIdx: 5, colIdx: 5, id: 'wms_6', stepNumber: 6, titleVi: 'Dispatch & Đối soát', department: 'Outbound', responsibleParty: 'Dispatch Lead', primaryFlow: 'FINANCIAL', inputs: ['Packed Pallets + DO'], requiredActions: ['Cân xe, bàn giao tài xế', 'Cập nhật tồn kho real-time'], outputs: ['Signed Delivery Note'], documents: ['Delivery Note', 'Outbound Manifest'], nextStepSummary: 'Hoàn tất ca xuất.', potentialRisks: ['Chậm slot siêu thị'], commonMistakes: ['Không đồng bộ tồn WMS sang ERP'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đã xuất kho bàn giao đội xe', costImpactUsd: 0, durationHint: '45 phút' },
    ],
    wmsLanes.map((l) => l.id)
  ),
  edges: [
    edge('we_1', 'wms_1', 'wms_2', 'INFORMATION', 'OS&D 16 th'),
    edge('we_2', 'wms_2', 'wms_3', 'PHYSICAL', '484 tốt'),
    edge('we_3', 'wms_3', 'wms_4', 'INFORMATION', 'RF Bin Sync'),
    edge('we_4', 'wms_4', 'wms_5', 'INFORMATION', 'FEFO Pick'),
    edge('we_5', 'wms_5', 'wms_6', 'PHYSICAL', 'Packed'),
  ],
  incidents: [
    {
      id: 'inc_wms_temp',
      atNodeId: 'wms_3',
      severity: 'CRITICAL',
      titleVi: 'Cảnh báo nhiệt độ: Pallet SKU-C09 đang nằm ngoài cửa dock (18°C)',
      causeVi: 'Nhân viên ca sáng ưu tiên cất hàng nước khoáng trước nên sữa chua chờ 35 phút ngoài nhiệt độ phòng.',
      evidence: [
        { label: 'Ngưỡng Cold Room', value: '2–6°C' },
        { label: 'Giá trị pallet', value: 'USD 1,400' },
      ],
      options: [
        { id: 'wa', labelVi: 'Đưa ngay toàn bộ SKU-C09 vào COLD-02-01, kiểm tra nhiệt độ lõi sản phẩm & thiết lập quy tắc Cold-First.', branchTag: 'COLD_SAVED', quality: 'OPTIMAL', consequenceVi: 'Cứu thành công pallet $1,400 và chuẩn hóa SOP nhập kho lạnh.', costDeltaUsd: 0, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 8, riskLevel: 'LOW', score: 100 },
        { id: 'wb', labelVi: 'Tiếp tục xếp xong hàng nước khoáng rồi mới đưa vào kho lạnh.', branchTag: 'COLD_SPOILED', quality: 'NEGATIVE', consequenceVi: 'Đứt gãy chuỗi lạnh! Lô sữa chua bị hủy ($1,400 thiệt hại) và trễ giao siêu thị.', costDeltaUsd: 1400, etdDeltaDays: 0, etaDeltaDays: 1, lcCompliance: 'VIOLATED', customerSatisfactionDelta: -40, riskLevel: 'CRITICAL', score: 10 },
      ],
    },
  ],
};

// ============================================================
// 7. LAB-SCM-01 — SUPPLY CHAIN PLANNING
// ============================================================
const scmLanes = [
  { id: 'demand', label: 'Market Demand', department: 'Thị trường', color: '#0e7490' },
  { id: 'sop', label: 'S&OP Planning', department: 'Hoạch định', color: '#2563eb' },
  { id: 'inv', label: 'Inventory (EOQ/ROP)', department: 'Tồn kho', color: '#0d9488' },
  { id: 'mrp', label: 'MRP & Production', department: 'Sản xuất', color: '#7c3aed' },
  { id: 'proc', label: 'Supplier / PO', department: 'Thu mua', color: '#d97706' },
  { id: 'dc', label: 'Distribution Center', department: 'Phân phối', color: '#0369a1' },
];

const SCM_SCENARIO: SimulationScenario = {
  id: 'scm-planning-lab',
  code: 'LAB-SCM-01',
  type: 'LAB',
  worldScene: 'SCM_NETWORK',
  titleVi: 'Mạng lưới Hoạch định Chuỗi cung ứng (EOQ · SS · ROP · MRP)',
  subtitleVi: 'Liên kết Dự báo nhu cầu → Tối ưu cỡ lô EOQ → Safety Stock 95% → Nhu cầu ròng MRP → PO.',
  telemetry: {
    shipmentId: 'LM-SCM-2606-099',
    shipper: 'Tier-1 Component Suppliers',
    consignee: 'Nhà máy & DC Toàn quốc',
    origin: 'Demand Plan (D=10,000/yr)',
    destination: 'MRP Week 4 Release',
    commodity: 'Linh kiện sản xuất chính',
    grossWeight: 'S = $50 / đơn',
    cbm: 'H = $4 / đv / năm',
    container: 'L = 9 ngày · Z = 1.65',
    incoterms: 'Service Level 95%',
    baseEtd: 'd = 40 đv/ngày',
    baseEta: 'σ_d = 8 đv',
    deadlines: 'Gross Req tuần 4 = 500 đv',
    baseCostUsd: 2000,
  },
  lanes: scmLanes,
  nodes: makeChain(
    'scm',
    [
      { laneIdx: 0, colIdx: 0, id: 'scm_1', stepNumber: 1, titleVi: 'Dự báo Nhu cầu (D=10,000)', department: 'Demand', responsibleParty: 'Demand Planner', primaryFlow: 'INFORMATION', inputs: ['Lịch sử bán hàng', 'Độ lệch chuẩn σ_d = 8'], requiredActions: ['Xác định d = 40 đv/ngày', 'Chia sẻ forecast với S&OP'], outputs: ['Consensus Forecast'], documents: ['Demand Forecast Sheet'], nextStepSummary: 'Chuyển S&OP cân bằng cung-cầu.', potentialRisks: ['Hiệu ứng Bullwhip'], commonMistakes: ['Không cập nhật mùa vụ'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'Chốt nhu cầu D=10,000/năm', costImpactUsd: 0, durationHint: '1 tuần' },
      { laneIdx: 1, colIdx: 1, id: 'scm_2', stepNumber: 2, titleVi: 'Chốt Ngân sách S&OP', department: 'S&OP', responsibleParty: 'SC Director', primaryFlow: 'FINANCIAL', inputs: ['S=$50/đơn, H=$4/đv/năm'], requiredActions: ['Xác nhận mục tiêu Service Level 95% (Z=1.65)'], outputs: ['Approved S&OP'], documents: ['S&OP Minutes'], nextStepSummary: 'Chạy EOQ & Safety Stock.', potentialRisks: ['Xung đột giữa Sales (tồn nhiều) & Finance (tồn ít)'], commonMistakes: ['Bỏ quên chi phí cơ hội vốn trong H'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'Phê duyệt Service Level 95%', costImpactUsd: 2000, durationHint: '2 ngày' },
      { laneIdx: 2, colIdx: 2, id: 'scm_3', stepNumber: 3, titleVi: 'Tính EOQ, Safety Stock & ROP', department: 'Inventory', responsibleParty: 'Inventory Analyst', primaryFlow: 'INFORMATION', linkedSection: 'Mô hình EOQ', stationKind: 'warehouse_wms', inputs: ['D, S, H, d, L, σ_d, Z'], requiredActions: ['Áp công thức EOQ tối ưu chi phí tổng', 'Tính Safety Stock & ngưỡng đặt lại ROP'], outputs: ['Inventory Parameters'], documents: ['EOQ Curve Sheet'], nextStepSummary: 'MRP tính nhu cầu ròng tuần 4.', potentialRisks: ['Stockout khi đặt muộn dưới ngưỡng ROP'], commonMistakes: ['Quên căn bậc 2 của Lead Time (√L)'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'Đang tối ưu thông số tồn kho EOQ/SS/ROP', costImpactUsd: 0, durationHint: '1 giờ' },
      { laneIdx: 3, colIdx: 3, id: 'scm_4', stepNumber: 4, titleVi: 'Chạy MRP Nhu cầu ròng', department: 'MRP', responsibleParty: 'Production Planner', primaryFlow: 'INFORMATION', linkedSection: 'Hoạch định MRP', stationKind: 'factory', inputs: ['Gross 500, OnHand 180, Sched 100'], requiredActions: ['Tính Net Requirement tuần 4', 'Tạo Planned Order Release'], outputs: ['PR (Purchase Requisition)'], documents: ['MRP Explosion Table'], nextStepSummary: 'Gửi PO tới nhà cung cấp.', potentialRisks: ['Chậm phát lệnh gây thiếu nguyên liệu'], commonMistakes: ['Quên trừ Scheduled Receipt'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'Đang lập bảng nhu cầu ròng MRP', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 4, colIdx: 4, id: 'scm_5', stepNumber: 5, titleVi: 'Phát PO & Nhà cung cấp giao', department: 'Procurement', responsibleParty: 'Buyer / Supplier', primaryFlow: 'PHYSICAL', inputs: ['PR được duyệt'], requiredActions: ['Phát hành PO, theo dõi Lead Time 9 ngày'], outputs: ['Inbound Delivery'], documents: ['Purchase Order (PO)'], nextStepSummary: 'Nhập kho trung tâm phân phối.', potentialRisks: ['NCC trễ hạn làm xói mòn Safety Stock'], commonMistakes: ['Chỉ phụ thuộc 1 nhà cung cấp duy nhất'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'NCC đang giao hàng về nhà máy', costImpactUsd: 0, durationHint: '9 ngày', isPhysicalMarker: true },
      { laneIdx: 5, colIdx: 5, id: 'scm_6', stepNumber: 6, titleVi: 'Bổ sung DC & Đáp ứng Đơn hàng', department: 'Distribution', responsibleParty: 'DC Manager', primaryFlow: 'PHYSICAL', inputs: ['Hàng thành phẩm'], requiredActions: ['Cân đối DRP, giữ Fill Rate ≥ 95%'], outputs: ['Order Fulfilled'], documents: ['DRP Dashboard'], nextStepSummary: 'Lặp lại vòng phản hồi dữ liệu nhu cầu.', potentialRisks: ['Mất cân bằng tồn giữa các kho vùng'], commonMistakes: ['Không đo lường Inventory Turnover'], relatedLessonSlug: 'demand-planning-eoq-mrp', shipmentStatusText: 'Cung ứng ổn định — Fill Rate 96%', costImpactUsd: 0, durationHint: 'Liên tục', isPhysicalMarker: true },
    ],
    scmLanes.map((l) => l.id)
  ),
  edges: [
    edge('sce_1', 'scm_1', 'scm_2', 'INFORMATION', 'Forecast'),
    edge('sce_2', 'scm_2', 'scm_3', 'FINANCIAL', 'S & H Cost'),
    edge('sce_3', 'scm_3', 'scm_4', 'INFORMATION', 'SS / ROP'),
    edge('sce_4', 'scm_4', 'scm_5', 'INFORMATION', 'PR 220 đv'),
    edge('sce_5', 'scm_5', 'scm_6', 'PHYSICAL', 'Inbound'),
  ],
  incidents: [
    {
      id: 'inc_scm_lt',
      atNodeId: 'scm_5',
      severity: 'WARNING',
      titleVi: 'Nhà cung cấp kéo dài Lead Time từ 9 ngày lên 16 ngày',
      causeVi: 'Thiếu container rỗng tại cảng xuất khiến Lead Time tăng đột biến +7 ngày.',
      evidence: [
        { label: 'SS cũ (L=9)', value: '40 đv' },
        { label: 'SS mới cần (L=16)', value: '1.65×8×4 = 53 đv' },
      ],
      options: [
        { id: 'sa', labelVi: 'Tính lại SS lên 53 đv, nâng ROP lên 693 đv và đẩy đơn khẩn sớm +7 ngày.', branchTag: 'REPLAN_OK', quality: 'OPTIMAL', consequenceVi: 'Ngăn chặn hoàn toàn nguy cơ đứt gãy sản xuất.', costDeltaUsd: 52, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 8, riskLevel: 'LOW', score: 100 },
        { id: 'sb', labelVi: 'Giữ nguyên ROP cũ 400 đv và chờ kết quả cuối tháng.', branchTag: 'STOCKOUT', quality: 'NEGATIVE', consequenceVi: 'Kho hết sạch hàng trong 7 ngày cuối trước khi lô tiếp theo cập bến!', costDeltaUsd: 1200, etdDeltaDays: 0, etaDeltaDays: 7, lcCompliance: 'AT_RISK', customerSatisfactionDelta: -35, riskLevel: 'HIGH', score: 20 },
      ],
    },
  ],
};

// ============================================================
// 8. LAB-TMS-01 — TRANSPORT & FLEET DISPATCH
// ============================================================
const tmsLanes = [
  { id: 'ord', label: 'Order Intake', department: 'Đơn giao DO', color: '#0e7490' },
  { id: 'plan', label: 'TMS Route Planner', department: 'Tuyến đường', color: '#2563eb' },
  { id: 'disp', label: 'Fleet Dispatch', department: 'Điều phối', color: '#0d9488' },
  { id: 'gps', label: 'Drivers / GPS', department: 'Vận chuyển', color: '#0369a1' },
  { id: 'pod', label: 'Customer POD', department: 'Giao hàng', color: '#16a34a' },
  { id: 'fin', label: 'Cost & OTIF KPI', department: 'Tài chính', color: '#d97706' },
];

const TMS_SCENARIO: SimulationScenario = {
  id: 'transport-tms-lab',
  code: 'LAB-TMS-01',
  type: 'LAB',
  worldScene: 'TMS_FLEET',
  titleVi: 'Điều phối Đội xe & Tối ưu Tuyến TMS (HCM – BD – ĐN)',
  subtitleVi: 'Kiểm tra ràng buộc kép Trọng lượng + CBM + Cấm tải nội thành và KPI OTIF.',
  telemetry: {
    shipmentId: 'LM-TMS-2606-101',
    shipper: 'Regional Distribution Hub',
    consignee: 'Cát Lái / Thủ Đức / ICD Sóng Thần',
    origin: 'Bình Dương / Q7 / Đồng Nai',
    destination: '3 Delivery Windows',
    commodity: 'DO-101, DO-102, DO-103',
    grossWeight: '12,200 kg tổng',
    cbm: '50 CBM tổng',
    container: 'Fleet: 1.5T / 5T / 8T',
    incoterms: 'SLA Time-window',
    baseEtd: '07:00 Departure',
    baseEta: '14:00 All Delivered',
    deadlines: 'Tuân thủ giờ cấm tải TP.HCM',
    baseCostUsd: 165,
  },
  lanes: tmsLanes,
  nodes: makeChain(
    'tms',
    [
      { laneIdx: 0, colIdx: 0, id: 'tms_1', stepNumber: 1, titleVi: 'Nhận 3 DO (101/102/103)', department: 'Order Intake', responsibleParty: 'CS Team', primaryFlow: 'INFORMATION', inputs: ['DO-101 4.2T · DO-102 1.2T · DO-103 6.8T'], requiredActions: ['Kiểm tra địa chỉ, SLA giờ nhận & cấm tải'], outputs: ['DO Queue'], documents: ['Delivery Orders (DO)'], nextStepSummary: 'Lập tuyến TMS.', potentialRisks: ['Không kiểm tra giờ cấm tải nội thành'], commonMistakes: ['Chỉ nhìn kg mà quên CBM'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: 'Nhận 3 đơn hàng nội địa', costImpactUsd: 0, durationHint: '30 phút' },
      { laneIdx: 1, colIdx: 1, id: 'tms_2', stepNumber: 2, titleVi: 'Phân xe theo Tải trọng & CBM', department: 'TMS Planner', responsibleParty: 'Route Analyst', primaryFlow: 'INFORMATION', linkedSection: 'Điều phối Xe', stationKind: 'office', inputs: ['Đội xe 1.5T, 5T, 8T'], requiredActions: ['Kiểm tra ràng buộc kép kg & CBM cho từng đơn', 'Lập kế hoạch xếp xe tối ưu'], outputs: ['Optimal Load Plan'], documents: ['Dispatch Manifest'], nextStepSummary: 'Phát lệnh điều xe.', potentialRisks: ['Quá tải cầu đường / bị xử phạt'], commonMistakes: ['Chỉ nhìn kg mà quên CBM'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: 'Đang ghép đơn với tải trọng xe', costImpactUsd: 0, durationHint: '30 phút' },
      { laneIdx: 2, colIdx: 2, id: 'tms_3', stepNumber: 3, titleVi: 'Xuất lệnh & Xếp hàng lên xe', department: 'Fleet Dispatch', responsibleParty: 'Dispatcher', primaryFlow: 'PHYSICAL', inputs: ['Manifest'], requiredActions: ['Kiểm tra giấy tờ xe, bấm chì'], outputs: ['3 Xe sẵn sàng lăn bánh'], documents: ['Trip Sheet'], nextStepSummary: 'Theo dõi GPS real-time.', potentialRisks: ['Trễ giờ xuất phát sáng'], commonMistakes: ['Chưa chốt nhiên liệu/lộ phí BOT'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: 'Đội xe rời kho đúng 07:00', costImpactUsd: 0, durationHint: '45 phút', isPhysicalMarker: true },
      { laneIdx: 3, colIdx: 3, id: 'tms_4', stepNumber: 4, titleVi: 'Theo dõi GPS & Cảnh báo kẹt xe', department: 'Drivers / GPS', responsibleParty: 'Fleet Monitor', primaryFlow: 'PHYSICAL', inputs: ['Tọa độ GPS mỗi 2 phút'], requiredActions: ['Định tuyến lại né nút giao Mỹ Thủy'], outputs: ['Live ETA'], documents: ['GPS Track Log'], nextStepSummary: 'Bàn giao hàng & thu ePOD.', potentialRisks: ['Hỏng xe dọc đường hoặc kẹt cảng Cát Lái'], commonMistakes: ['Không báo sớm ETA mới cho khách'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: '3 xe đang trên tuyến (On-track)', costImpactUsd: 0, durationHint: '2 giờ', isPhysicalMarker: true },
      { laneIdx: 4, colIdx: 4, id: 'tms_5', stepNumber: 5, titleVi: 'Giao hàng & Chụp ePOD', department: 'Customer POD', responsibleParty: 'Driver', primaryFlow: 'INFORMATION', inputs: ['Hàng hóa & DO'], requiredActions: ['Thu chữ ký xác nhận đủ lượng/đúng giờ'], outputs: ['Signed ePOD'], documents: ['Electronic POD'], nextStepSummary: 'Tính chi phí & KPI OTIF.', potentialRisks: ['Thiếu xác nhận tình trạng hàng hỏng'], commonMistakes: ['Mất bản cứng biên bản giao nhận'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: 'Đã giao đủ 3/3 điểm', costImpactUsd: 0, durationHint: '1 giờ' },
      { laneIdx: 5, colIdx: 5, id: 'tms_6', stepNumber: 6, titleVi: 'Quyết toán Tuyến & Đo OTIF', department: 'Finance KPI', responsibleParty: 'Transport Manager', primaryFlow: 'FINANCIAL', linkedSection: 'KPI OTIF', stationKind: 'bank', inputs: ['Số km tuyến & dữ liệu giao hàng'], requiredActions: ['Tính chi phí chuyến Truck 8T', 'Đánh giá tỷ lệ giao đúng hạn & đủ lượng (OTIF)'], outputs: ['KPI & Settlement'], documents: ['Freight Settlement', 'OTIF Report'], nextStepSummary: 'Cải tiến tuyến đường tuần sau.', potentialRisks: ['Chi phí chạy rỗng (empty miles) cao'], commonMistakes: ['Tính OTIF bằng trung bình cộng'], relatedLessonSlug: 'transport-tms-multimodal-otif', shipmentStatusText: 'Đang đối soát chi phí tuyến & KPI OTIF', costImpactUsd: 0, durationHint: '1 giờ' },
    ],
    tmsLanes.map((l) => l.id)
  ),
  edges: [
    edge('te_1', 'tms_1', 'tms_2', 'INFORMATION', '3 DO'),
    edge('te_2', 'tms_2', 'tms_3', 'INFORMATION', 'Load Plan'),
    edge('te_3', 'tms_3', 'tms_4', 'PHYSICAL', 'In Transit'),
    edge('te_4', 'tms_4', 'tms_5', 'PHYSICAL', 'Arrival'),
    edge('te_5', 'tms_5', 'tms_6', 'FINANCIAL', 'ePOD → Pay'),
  ],
  incidents: [
    {
      id: 'inc_tms_curfew',
      atNodeId: 'tms_4',
      severity: 'WARNING',
      titleVi: 'Kẹt xe nặng hướng Cát Lái — Nguy cơ trễ khung giờ SLA',
      causeVi: 'Tai nạn giao thông tại đường Nguyễn Thị Định khiến thời gian di chuyển tăng +90 phút.',
      evidence: [
        { label: 'Chuyến bị ảnh hưởng', value: 'DO-101 (Truck 5T)' },
        { label: 'Phí dời slot', value: 'USD 80 nếu trễ' },
      ],
      options: [
        { id: 'ta', labelVi: 'Chuyển hướng qua cao tốc Long Thành – Vành Đai 2 và báo trước cảng cập nhật ETA.', branchTag: 'REROUTE_OK', quality: 'OPTIMAL', consequenceVi: 'Chạy thêm 12 km nhưng kịp slot giao hàng, bảo vệ OTIF.', costDeltaUsd: 15, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 5, riskLevel: 'LOW', score: 100 },
        { id: 'tb', labelVi: 'Giữ nguyên lộ trình kẹt xe và không báo khách.', branchTag: 'SLOT_MISS', quality: 'NEGATIVE', consequenceVi: 'Trễ slot nhận hàng, mất phí chờ xe và giảm OTIF.', costDeltaUsd: 95, etdDeltaDays: 0, etaDeltaDays: 1, lcCompliance: 'AT_RISK', customerSatisfactionDelta: -25, riskLevel: 'HIGH', score: 25 },
      ],
    },
  ],
};

// ============================================================
// 9. LAB-CAP-01 — ENTERPRISE 3PL CONTROL TOWER (8 DEPARTMENTS)
// ============================================================
const capLanes = [
  { id: 'sales', label: '1. Sales', department: 'Kinh doanh', color: '#0e7490' },
  { id: 'pricing', label: '2. Pricing', department: 'Giá vốn', color: '#2563eb' },
  { id: 'ops', label: '3. Operations', department: 'Khai thác', color: '#0d9488' },
  { id: 'wh', label: '4. WH & Trucking', department: 'Kho & Xe', color: '#0369a1' },
  { id: 'docs', label: '5. Documentation', department: 'Chứng từ', color: '#4f46e5' },
  { id: 'customs', label: '6. Customs', department: 'Hải quan', color: '#7c3aed' },
  { id: 'pod', label: '7. Dest Agent', department: 'Đại lý đích', color: '#0f766e' },
  { id: 'fin', label: '8. Finance (P&L)', department: 'Tài chính', color: '#d97706' },
];

export const CAPSTONE_SCENARIO: SimulationScenario = {
  id: 'enterprise-3pl-capstone-lab',
  code: 'LAB-CAP-01',
  type: 'LAB',
  worldScene: 'ENTERPRISE_3PL',
  titleVi: 'Enterprise 3PL Control Tower: 1×40\'HC VNSGN → NLRTM (CIF)',
  subtitleVi: 'Điều phối xuyên suốt 8 phòng ban — Mọi thay đổi chi phí, container, chứng từ đều tự động đồng bộ P&L & lịch trình.',
  telemetry: {
    shipmentId: 'LM-3PL-CAP-2606',
    shipper: 'Saigon Apparel Group',
    consignee: 'Benelux Fashion BV',
    origin: 'Cát Lái (VNSGN)',
    destination: 'Rotterdam (NLRTM)',
    commodity: '1,000 thùng Hàng may mặc (HS 6205)',
    grossWeight: '12,000 kg',
    cbm: '61.5 CBM',
    container: "1×40'HC (Tare 3,750 kg)",
    incoterms: 'CIF Rotterdam (ICC C)',
    baseEtd: '24/06/2027',
    baseEta: '26/07/2027',
    deadlines: 'Cut-off VGM/SI: 22/06 15:00',
    baseCostUsd: 3050,
    sellingRateUsd: 3850,
    transshipmentDefault: 'Direct (32 ngày)',
  },
  lanes: capLanes,
  nodes: makeChain(
    'cap',
    [
      { laneIdx: 0, colIdx: 0, id: 'cap_1', stepNumber: 1, titleVi: 'Sales: Chốt Hợp đồng CIF $3,850', department: 'Sales', responsibleParty: 'Account Manager', primaryFlow: 'FINANCIAL', linkedSection: '1. Báo giá & Giá vốn', stationKind: 'office', inputs: ['RFQ 1×40\'HC Garment → NLRTM'], requiredActions: ['Chốt Selling Rate $3,850 All-in CIF', 'Xác định trách nhiệm bảo hiểm theo CIF'], outputs: ['Job Order'], documents: ['Customer PO', 'Sales Contract'], nextStepSummary: 'Pricing chốt giá vốn mua vào.', potentialRisks: ['Bán giá thấp hơn chi phí thị trường'], commonMistakes: ['Quên ghi trách nhiệm bảo hiểm tối thiểu của CIF'], relatedLessonSlug: 'incoterms-2020-mastery', shipmentStatusText: 'Job Order đã mở · Selling $3,850', costImpactUsd: 0, durationHint: '2 giờ' },
      { laneIdx: 1, colIdx: 1, id: 'cap_2', stepNumber: 2, titleVi: 'Pricing: Tổng hợp Giá vốn', department: 'Pricing', responsibleParty: 'Pricing Lead', primaryFlow: 'FINANCIAL', linkedSection: '1. Báo giá & Giá vốn', stationKind: 'office', inputs: ['O/F $2,400 + Origin $450 + Cus $120 + Ins $80'], requiredActions: ['So sánh Direct vs Feeder', 'Tổng hợp toàn bộ Buying Cost'], outputs: ['Cost Sheet'], documents: ['Carrier Quote', 'Local Tariff'], nextStepSummary: 'Operations đặt Booking & thiết bị.', potentialRisks: ['Biến động phụ phí BAF/PSS'], commonMistakes: ['Thiếu phí mua bảo hiểm trong giá vốn CIF'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đang khóa bảng giá vốn đầu vào', costImpactUsd: 3050, durationHint: '3 giờ' },
      { laneIdx: 2, colIdx: 2, id: 'cap_3', stepNumber: 3, titleVi: 'Ops: Booking & Khai báo VGM', department: 'Operations', responsibleParty: 'Ops Manager', primaryFlow: 'INFORMATION', linkedSection: '2. Booking & VGM', stationKind: 'weighbridge', inputs: ['GW 12,000 kg + Tare 40\'HC'], requiredActions: ['Booking 40\'HC', 'Tính & khai SOLAS VGM'], outputs: ['Booking Confirmation & VGM'], documents: ['B/C', 'VGM Slip'], nextStepSummary: 'Điều xe kéo cont rỗng & đóng hàng.', potentialRisks: ['Sai Tare weight cont 40\'HC'], commonMistakes: ['Dùng Tare 40\'GP thay vì 40\'HC'], relatedLessonSlug: 'maritime-containers-iso6346', shipmentStatusText: 'Đã có Booking · Đang xác minh VGM', costImpactUsd: 0, durationHint: '4 giờ' },
      { laneIdx: 3, colIdx: 3, id: 'cap_4', stepNumber: 4, titleVi: 'WH & Trucking: Đóng 1,000 thùng', department: 'Warehouse & Trucking', responsibleParty: 'WH & Fleet Team', primaryFlow: 'PHYSICAL', linkedSection: '2. Booking & VGM', stationKind: 'truck', inputs: ['1,000 thùng may mặc'], requiredActions: ['Kiểm cont sạch khô', 'Đóng hàng, bấm chì Seal, kéo hạ bãi Cát Lái'], outputs: ['EIR Hạ bãi'], documents: ['Tally Sheet', 'EIR'], nextStepSummary: 'Chứng từ hoàn tất CI/P/L/B/L & bảo hiểm.', potentialRisks: ['Ẩm ướt hàng dệt may trong cont'], commonMistakes: ['Không đặt gói hút ẩm đường biển đi châu Âu'], relatedLessonSlug: 'warehouse-wms-fifo-fefo', shipmentStatusText: 'Đã đóng 40\'HC · Hạ bãi Cát Lái', costImpactUsd: 0, durationHint: '1 ngày', isPhysicalMarker: true },
      { laneIdx: 4, colIdx: 4, id: 'cap_5', stepNumber: 5, titleVi: 'Docs: Bộ Chứng từ & Bảo hiểm CIF', department: 'Documentation', responsibleParty: 'Docs Lead', primaryFlow: 'INFORMATION', linkedSection: '3. Bảo hiểm & Chứng từ', stationKind: 'office', inputs: ['CI, P/L, SI, Bảo hiểm, C/O'], requiredActions: ['Xác thực 100% trường dữ liệu', 'Kiểm tra điều khoản bảo hiểm tối thiểu CIF'], outputs: ['Validated Docs & Final B/L'], documents: ['CI', 'P/L', 'B/L', 'Insurance Policy', 'C/O'], nextStepSummary: 'Thông quan Hải quan xuất khẩu.', potentialRisks: ['Sai lệch hồ sơ làm chặn thông quan'], commonMistakes: ['Nhầm ICC (A) bắt buộc của CIP sang CIF'], relatedLessonSlug: 'international-sales-contract-lc', shipmentStatusText: 'Đang xác thực bộ chứng từ xuất khẩu', costImpactUsd: 0, durationHint: '4 giờ' },
      { laneIdx: 5, colIdx: 5, id: 'cap_6', stepNumber: 6, titleVi: 'Customs: Thông quan & C/O EU', department: 'Customs', responsibleParty: 'Customs Team', primaryFlow: 'INFORMATION', linkedSection: '4. Hải quan & EVFTA', stationKind: 'customs', inputs: ['Docs Validated 100%'], requiredActions: ['Truyền tờ khai VNACCS (mô phỏng)', 'Chuẩn bị mẫu C/O ưu đãi EVFTA đi Hà Lan'], outputs: ['Cleared Declaration'], documents: ['Tờ khai XK', 'C/O EVFTA'], nextStepSummary: 'Tàu khởi hành VNSGN → NLRTM.', potentialRisks: ['Bị chặn nếu Docs chưa hoàn tất'], commonMistakes: ['Khai lệch HS code giữa tờ khai & C/O'], relatedLessonSlug: 'vietnam-customs-clearance-tt39', shipmentStatusText: 'Chờ xác thực chứng từ để thông quan', costImpactUsd: 0, durationHint: '4 giờ' },
      { laneIdx: 6, colIdx: 6, id: 'cap_7', stepNumber: 7, titleVi: 'Dest Agent: Arrival Notice & Giao Rotterdam', department: 'Destination Agent', responsibleParty: 'Rotterdam Office', primaryFlow: 'PHYSICAL', linkedSection: '4. Hải quan & EVFTA', stationKind: 'port_crane', inputs: ['B/L + C/O + A/N'], requiredActions: ['Phát A/N trước ETA', 'Cấp D/O và giao kho Benelux'], outputs: ['POD Rotterdam'], documents: ['Arrival Notice', 'D/O', 'POD'], nextStepSummary: 'Quyết toán tài chính toàn Job.', potentialRisks: ['Tắc cảng Rotterdam phát sinh DEM'], commonMistakes: ['Không gửi trước C/O cho đại lý nhập'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Giao thành công tại Rotterdam!', costImpactUsd: 0, durationHint: '32 ngày', isPhysicalMarker: true },
      { laneIdx: 7, colIdx: 7, id: 'cap_8', stepNumber: 8, titleVi: 'Finance: Quyết toán P&L', department: 'Finance', responsibleParty: 'Finance Controller', primaryFlow: 'FINANCIAL', linkedSection: '5. Quyết toán Lợi nhuận (P&L)', stationKind: 'bank', inputs: ['Doanh thu (AR) vs Tổng giá vốn (AP)'], requiredActions: ['Đối chiếu công nợ AP/AR', 'Tính Gross Profit & Margin của lô hàng'], outputs: ['Closed Job P&L'], documents: ['AR Invoice', 'AP Vouchers', 'Job P&L'], nextStepSummary: 'Đóng dự án 3PL Capstone.', potentialRisks: ['Lệch tỷ giá hoặc phụ phí phát sinh chưa thu lại khách'], commonMistakes: ['Chốt Job trước khi hãng tàu gửi đủ hóa đơn đích'], relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', shipmentStatusText: 'Đang đối soát công nợ & chốt P&L', costImpactUsd: 0, durationHint: '2 ngày' },
    ],
    capLanes.map((l) => l.id)
  ),
  edges: [
    edge('cpe_1', 'cap_1', 'cap_2', 'FINANCIAL', 'Sell $3,850'),
    edge('cpe_2', 'cap_2', 'cap_3', 'FINANCIAL', 'Cost $3,050'),
    edge('cpe_3', 'cap_3', 'cap_4', 'INFORMATION', 'B/C & Lệnh rỗng'),
    edge('cpe_4', 'cap_4', 'cap_5', 'PHYSICAL', 'Hạ bãi Cát Lái'),
    edge('cpe_5', 'cap_5', 'cap_6', 'INFORMATION', 'Docs 100%'),
    edge('cpe_6', 'cap_6', 'cap_7', 'PHYSICAL', '32d VNSGN→NLRTM'),
    edge('cpe_7', 'cap_7', 'cap_8', 'FINANCIAL', 'POD → Close P&L'),
    edge('cpe_f1', 'cap_1', 'cap_8', 'FINANCIAL', 'AR $3,850'),
  ],
  incidents: [
    {
      id: 'inc_cap_ins',
      atNodeId: 'cap_5',
      severity: 'WARNING',
      titleVi: 'Kiểm tra bảo hiểm CIF & tắc nhẹ bãi Cát Lái',
      causeVi: 'Khách hàng hỏi lại liệu gói bảo hiểm $80 có đáp ứng đúng tối thiểu CIF hay phải nâng lên ICC (A), đồng thời bãi Cát Lái dự báo kẹt xe 4 giờ.',
      evidence: [
        { label: 'Incoterms', value: 'CIF Rotterdam (Incoterms® 2020)' },
        { label: 'Nâng lên ICC (A)', value: '+$55 chi phí' },
      ],
      options: [
        { id: 'cp_a', labelVi: 'Giải thích chuẩn ICC (C) đủ mức tối thiểu CIF; đề xuất nâng cấp ICC (A) nếu khách đồng ý trả thêm $55 & book slot hạ bãi sớm.', branchTag: 'CAP_OPT', quality: 'OPTIMAL', consequenceVi: 'Đúng chuẩn pháp lý ICC 723E, giữ nguyên margin và chủ động né kẹt cảng.', costDeltaUsd: 0, etdDeltaDays: 0, etaDeltaDays: 0, lcCompliance: 'PASS', customerSatisfactionDelta: 8, riskLevel: 'LOW', score: 100 },
        { id: 'cp_b', labelVi: 'Tự ý nâng ICC (A) tốn thêm $55 không báo khách và chờ hạ bãi sát giờ Cut-off.', branchTag: 'CAP_RISK', quality: 'ACCEPTABLE', consequenceVi: 'An toàn bảo hiểm nhưng giảm biên lợi nhuận $55 và tăng rủi ro rớt tàu.', costDeltaUsd: 55, etdDeltaDays: 0, etaDeltaDays: 1, lcCompliance: 'PASS', customerSatisfactionDelta: -5, riskLevel: 'MEDIUM', score: 65 },
      ],
    },
  ],
};

export const LAB_SCENARIOS: SimulationScenario[] = [
  OCEAN_OPS_SCENARIO,
  DOC_SCENARIO,
  QUO_SCENARIO,
  AIR_SCENARIO,
  CUS_SCENARIO,
  WMS_SCENARIO,
  SCM_SCENARIO,
  TMS_SCENARIO,
  CAPSTONE_SCENARIO,
];

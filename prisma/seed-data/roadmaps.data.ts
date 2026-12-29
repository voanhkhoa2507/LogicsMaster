export interface StageSeed {
  level: number;
  code: string;
  nodeLabelVi: string;
  nodeLabelEn: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  requiredKnowledge: string[];
  targetSkills: string[];
  lessonSlugs: string[];
  exercises: string[];
  labSlugs: string[];
  caseSlugs: string[];
  examSlug: string | null;
  certSlugs: string[];
  unlockMinXp: number;
  unlockCriteriaVi: string;
  unlockCriteriaEn: string;
}

export interface RoadmapSeed {
  slug: string;
  titleVi: string;
  titleEn: string;
  category: 'CORE' | 'SPECIALIZED';
  icon: string;
  accentColor: string;
  descriptionVi: string;
  descriptionEn: string;
  targetRoles: string[];
  estimatedWeeks: number;
  orderIndex: number;
  stages: StageSeed[];
}

function buildSevenStages(params: {
  domainVi: string;
  domainEn: string;
  baseLessons: string[];
  labs: string[];
  cases: string[];
  exam: string;
  certs: string[];
  customNodes?: Array<{
    nodeVi: string;
    nodeEn: string;
    titleVi: string;
    titleEn: string;
    descVi: string;
    know: string[];
    skills: string[];
    ex: string[];
  }>;
}): StageSeed[] {
  const defaults = [
    {
      nodeVi: 'Khởi đầu (L0)',
      nodeEn: 'Origin (L0)',
      titleVi: `Người mới bắt đầu – Làm quen ${params.domainVi}`,
      titleEn: `Zero-to-One Foundations – ${params.domainEn}`,
      descVi: `Xây dựng tư duy tổng quan về vai trò của ${params.domainVi} trong chuỗi cung ứng toàn cầu và thuật ngữ tiếng Anh cốt lõi.`,
      know: ['Bức tranh chuỗi cung ứng đầu–cuối', 'Các chủ thể tham gia (Shipper, Consignee, Carrier, Forwarder, 3PL, Hải quan)', 'Thuật ngữ viết tắt nền tảng (ETA, ETD, POD, POL, GW, CBM)'],
      skills: ['Đọc hiểu sơ đồ dòng hàng – dòng tiền – dòng thông tin', 'Sử dụng bảng thuật ngữ song ngữ EN–VI'],
      ex: ['Lập sơ đồ chuỗi cung ứng 1 mặt hàng xuất khẩu Việt Nam', 'Ôn 15 thẻ Flashcard thuật ngữ cơ bản'],
    },
    {
      nodeVi: 'Nền tảng (L1)',
      nodeEn: 'Basics (L1)',
      titleVi: 'Kiến thức Cơ bản & Khung Pháp lý Chuẩn',
      titleEn: 'Core Principles & Standards',
      descVi: 'Nắm chắc Incoterms® 2020, quy ước đóng gói, đơn vị đo lường và sự khác biệt giữa chuẩn quốc tế với thực tiễn Việt Nam.',
      know: ['11 điều kiện Incoterms® 2020 (ICC Pub. 723E)', 'Quy đổi CBM, Gross Weight, Chargeable Weight', 'Khung pháp lý cơ bản & cơ quan quản lý tại Việt Nam'],
      skills: ['Phân định rủi ro & chi phí giữa người bán và người mua', 'Tính đúng CBM và chọn phương án container sơ bộ'],
      ex: ['So sánh FOB vs FCA cho lô hàng đóng container', 'Tính CBM cho 3 kích thước thùng carton'],
    },
    {
      nodeVi: 'Nghiệp vụ (L2)',
      nodeEn: 'Operations (L2)',
      titleVi: `Kiến thức Nghiệp vụ ${params.domainVi}`,
      titleEn: `Operational Mastery – ${params.domainEn}`,
      descVi: 'Đi sâu vào bộ chứng từ tác nghiệp, cấu trúc cước phí/phụ phí, KPI vận hành và tiêu chuẩn chuyên ngành.',
      know: ['Cấu trúc chứng từ chuẩn & quy tắc kiểm tra chéo', 'Hệ thống phụ phí địa phương (Local Charges), DEM/DET, TACT', 'Quy chuẩn an toàn (VGM, DG) và quản trị chất lượng'],
      skills: ['Đọc hiểu B/L, AWB, Invoice, Packing List, C/O', 'Xây dựng bảng chi phí & kiểm tra tính hợp lệ hồ sơ'],
      ex: ['Đối chiếu sai lệch 5 trường giữa Invoice và Packing List', 'Hoàn thành quiz trắc nghiệm giữa giai đoạn'],
    },
    {
      nodeVi: 'Thực hành (L3)',
      nodeEn: 'Lab Console (L3)',
      titleVi: 'Thực hành Từng Công đoạn trên Phòng Lab',
      titleEn: 'Hands-on Operational Lab Execution',
      descVi: 'Trực tiếp thao tác biểu mẫu, tính toán và điều phối nghiệp vụ trong phòng thực hành tương tác có chấm điểm tự động.',
      know: ['Quy trình chuẩn SOP từng bước', 'Cách phát hiện và sửa sai lệch dữ liệu thực tế'],
      skills: ['Lập bộ chứng từ xuất khẩu chuẩn xác ≥85%', 'Xây dựng báo giá hoàn chỉnh kèm điều kiện hiệu lực'],
      ex: ['Hoàn thành tối thiểu 1 Lab nghiệp vụ đạt ≥70/100 điểm'],
    },
    {
      nodeVi: 'Xử lý Sự cố (L4)',
      nodeEn: 'Exceptions (L4)',
      titleVi: 'Xử lý Tình huống Phát sinh & Rủi ro',
      titleEn: 'Exception Handling & Risk Mitigation',
      descVi: 'Đối mặt với blank sailing, lệch chứng từ, phân luồng đỏ, tồn kho âm, trễ giao hàng và khiếu nại khách hàng.',
      know: ['Quy trình xử lý sự cố và leo thang (Escalation Matrix)', 'Trách nhiệm pháp lý, bảo hiểm hàng hóa ICC (A)/(B)/(C)'],
      skills: ['Ra quyết định cân bằng giữa Chi phí – Thời gian – Tuân thủ – Dịch vụ', 'Phản hồi email chuyên nghiệp cho khách hàng và hãng vận chuyển'],
      ex: ['Giải quyết 1 Case Study cấp độ Intermediate/Advanced đạt ≥70đ'],
    },
    {
      nodeVi: 'Tổng hợp (L5)',
      nodeEn: 'Capstone (L5)',
      titleVi: 'Thực hành Dự án Tổng hợp Liên phòng ban',
      titleEn: 'End-to-End Integrated Capstone Project',
      descVi: 'Điều hành trọn vẹn một đơn hàng/chuỗi cung ứng quốc tế có dữ liệu liên kết giữa Báo giá, Chứng từ, Hải quan, Kho và Giao hàng.',
      know: ['Tích hợp dữ liệu đa bộ phận (Sales – Pricing – Docs – Ops – Customs – Finance)', 'Kiểm soát biên lợi nhuận và KPI toàn trình (OTIF, Perfect Order)'],
      skills: ['Quản lý timeline ETD/ETA/Cut-off không bỏ sót mốc quan trọng', 'Hoàn tất bộ hồ sơ quyết toán lô hàng'],
      ex: ['Hoàn thành Lab Tổng hợp Doanh nghiệp 3PL'],
    },
    {
      nodeVi: 'Sẵn sàng Nghề nghiệp (L6)',
      nodeEn: 'Job Ready (L6)',
      titleVi: 'Năng lực Làm việc Thực tế & Thi Chứng chỉ',
      titleEn: 'Job Readiness & Global Certification Prep',
      descVi: 'Đánh giá toàn diện bằng đề thi thử theo khung năng lực quốc tế và hoàn thiện Portfolio thực hành cá nhân.',
      know: ['Chuẩn năng lực vị trí chuyên viên/quản lý', 'Cấu trúc kỳ thi chứng chỉ quốc tế liên quan'],
      skills: ['Vượt qua Mock Exam đạt ≥70%', 'Tự tin bảo vệ giải pháp trong phỏng vấn tuyển dụng'],
      ex: ['Hoàn thành bài thi tổng hợp & đạt danh hiệu Ready'],
    },
  ];

  const items = params.customNodes || defaults;
  const xpThresholds = [0, 40, 120, 240, 380, 540, 720];

  return items.map((d, level) => ({
    level,
    code: `L${level}`,
    nodeLabelVi: d.nodeVi,
    nodeLabelEn: d.nodeEn,
    titleVi: d.titleVi,
    titleEn: d.titleEn,
    descriptionVi: d.descVi,
    descriptionEn: d.descVi,
    requiredKnowledge: d.know,
    targetSkills: d.skills,
    lessonSlugs:
      level <= 2
        ? [params.baseLessons[Math.min(level, params.baseLessons.length - 1)]].filter(Boolean)
        : level === 4
          ? [params.baseLessons[params.baseLessons.length - 1]].filter(Boolean)
          : [],
    exercises: d.ex,
    labSlugs:
      level === 3
        ? params.labs.slice(0, 2)
        : level === 5
          ? ['enterprise-3pl-capstone-lab']
          : level === 2
            ? params.labs.slice(0, 1)
            : [],
    caseSlugs: level === 4 ? params.cases.slice(0, 2) : level === 5 ? params.cases.slice(0, 1) : [],
    examSlug: level === 6 ? params.exam : level === 2 ? 'incoterms-2020-mastery-test' : null,
    certSlugs: level >= 5 ? params.certs : params.certs.slice(0, 1),
    unlockMinXp: xpThresholds[level],
    unlockCriteriaVi:
      level === 0
        ? 'Mở sẵn cho tất cả học viên mới.'
        : `Khuyến nghị đạt ≥${xpThresholds[level]} XP hoặc hoàn thành chặng L${level - 1} (bạn vẫn có thể khám phá trước nội dung).`,
    unlockCriteriaEn:
      level === 0
        ? 'Open for all beginners.'
        : `Recommended: ≥${xpThresholds[level]} XP or complete L${level - 1} (open browsing enabled).`,
  }));
}

export const ROADMAPS_DATA: RoadmapSeed[] = [
  // 8 CORE ROADMAPS (Section 4.1–4.8)
  {
    slug: 'freight-forwarding',
    titleVi: 'Freight Forwarding – Giao nhận Vận tải Quốc tế',
    titleEn: 'International Freight Forwarding',
    category: 'CORE',
    icon: 'Ship',
    accentColor: 'teal',
    descriptionVi: 'Lộ trình toàn diện từ người chưa biết gì đến chuyên viên Sales/Pricing/Docs/Ops tại doanh nghiệp giao nhận quốc tế, bám sát khung FIATA Diploma.',
    descriptionEn: 'Complete pathway from zero background to freight sales, pricing, docs, and ops specialist aligned with FIATA standards.',
    targetRoles: ['Logistics Coordinator', 'Pricing / Quotation Executive', 'Customer Service (CS)', 'Documentation Staff', 'FIATA Candidate'],
    estimatedWeeks: 18,
    orderIndex: 1,
    stages: buildSevenStages({
      domainVi: 'Giao nhận Vận tải Quốc tế',
      domainEn: 'Freight Forwarding',
      baseLessons: ['incoterms-2020-mastery', 'ocean-freight-fcl-lcl-bl', 'air-cargo-awb-pricing', 'cargo-insurance-icc-claims'],
      labs: ['freight-quotation-lab', 'export-documentation-lab', 'ocean-shipping-ops-lab'],
      cases: ['ff-blank-sailing-delay', 'ff-incomplete-rfq-demdet'],
      exam: 'fiata-diploma-full-mock',
      certs: ['fiata-diploma', 'icc-incoterms-2020'],
    }),
  },
  {
    slug: 'import-export',
    titleVi: 'Import – Export – Xuất nhập khẩu & Hải quan',
    titleEn: 'Import–Export & Customs Compliance',
    category: 'CORE',
    icon: 'FileCheck2',
    accentColor: 'blue',
    descriptionVi: 'Làm chủ hợp đồng ngoại thương, Incoterms® 2020, thanh toán quốc tế L/C, bộ chứng từ XNK, quy tắc xuất xứ C/O và quy trình thông quan tại Việt Nam.',
    descriptionEn: 'Master trade contracts, Incoterms® 2020, L/C payments, export/import documentation, C/O rules, and Vietnam customs clearance.',
    targetRoles: ['Import-Export Specialist', 'Customs Broker / Declarant', 'Trade Compliance Analyst', 'Docs Officer'],
    estimatedWeeks: 16,
    orderIndex: 2,
    stages: buildSevenStages({
      domainVi: 'Xuất nhập khẩu & Hải quan',
      domainEn: 'Import–Export & Customs',
      baseLessons: ['incoterms-2020-mastery', 'international-sales-contract-lc', 'vietnam-customs-clearance-tt39'],
      labs: ['export-documentation-lab', 'customs-clearance-lab'],
      cases: ['ie-invoice-pl-discrepancy', 'ie-wrong-hs-co-rejection'],
      exam: 'import-export-customs-exam',
      certs: ['icc-incoterms-2020', 'fiata-diploma'],
    }),
  },
  {
    slug: 'ocean-freight',
    titleVi: 'Shipping & Ocean Freight – Vận tải Biển',
    titleEn: 'Shipping & Ocean Freight Operations',
    category: 'CORE',
    icon: 'Anchor',
    accentColor: 'navy',
    descriptionVi: 'Chuyên sâu cấu trúc ngành hàng hải, Shipping Lines, tiêu chuẩn container ISO 6346, Booking, VGM, SI, Bill of Lading, phụ phí và DEM/DET/Storage.',
    descriptionEn: 'Deep dive into maritime structure, carriers, ISO 6346 containers, booking, VGM, SI, B/L, surcharges, and DEM/DET.',
    targetRoles: ['Ocean Pricing Executive', 'Booking Desk Officer', 'Carrier Operations', 'Port Agency Staff'],
    estimatedWeeks: 14,
    orderIndex: 3,
    stages: buildSevenStages({
      domainVi: 'Vận tải Biển & Container',
      domainEn: 'Ocean Freight & Containers',
      baseLessons: ['ocean-freight-fcl-lcl-bl', 'maritime-containers-iso6346', 'dangerous-goods-safety-security'],
      labs: ['ocean-shipping-ops-lab', 'freight-quotation-lab'],
      cases: ['ff-blank-sailing-delay', 'ff-incomplete-rfq-demdet'],
      exam: 'practical-doc-calculation-exam',
      certs: ['fiata-diploma', 'ascm-cltd'],
    }),
  },
  {
    slug: 'air-freight',
    titleVi: 'Air Freight – Vận tải Hàng không',
    titleEn: 'Air Freight & Cargo Operations',
    category: 'CORE',
    icon: 'Plane',
    accentColor: 'indigo',
    descriptionVi: 'Từ cấu trúc hãng bay & ULD, tính trọng lượng thể tích chia 6.000, tối ưu Breakpoint TACT, lập MAWB/HAWB đến hàng nguy hiểm & hàng đặc biệt.',
    descriptionEn: 'Aircraft & ULDs, volumetric weight (÷6000), TACT weight-break pricing, MAWB/HAWB, DG, and special cargo handling.',
    targetRoles: ['Air Cargo Operator', 'Air Pricing Analyst', 'Airport Handling Coordinator'],
    estimatedWeeks: 12,
    orderIndex: 4,
    stages: buildSevenStages({
      domainVi: 'Vận tải Hàng không',
      domainEn: 'Air Freight',
      baseLessons: ['air-cargo-awb-pricing', 'dangerous-goods-safety-security', 'cargo-insurance-icc-claims'],
      labs: ['air-freight-ops-lab', 'freight-quotation-lab'],
      cases: ['ff-incomplete-rfq-demdet'],
      exam: 'fiata-diploma-full-mock',
      certs: ['iata-cargo', 'fiata-diploma'],
    }),
  },
  {
    slug: 'warehouse-management',
    titleVi: 'Warehouse Management – Quản lý Kho & WMS',
    titleEn: 'Warehouse Management & Inventory Control',
    category: 'CORE',
    icon: 'Warehouse',
    accentColor: 'emerald',
    descriptionVi: 'Làm chủ thiết kế mặt bằng kho, quy trình Receiving–Put-away–Picking–Packing–Dispatch, FIFO/FEFO/LIFO, phân tích ABC, Safety Stock, Cycle Counting và WMS.',
    descriptionEn: 'Master warehouse layout, inbound-to-outbound ops, FIFO/FEFO, ABC, Safety Stock, cycle counting, 5S/Kaizen, and WMS.',
    targetRoles: ['Warehouse Supervisor', 'Inventory Controller', 'WMS Operator', 'Fulfillment Lead'],
    estimatedWeeks: 14,
    orderIndex: 5,
    stages: buildSevenStages({
      domainVi: 'Quản trị Kho hàng (WMS)',
      domainEn: 'Warehouse Management',
      baseLessons: ['warehouse-wms-fifo-fefo', 'demand-planning-eoq-mrp', 'digital-green-logistics-esg'],
      labs: ['warehouse-wms-lab', 'scm-planning-lab'],
      cases: ['wh-inventory-variance-fefo'],
      exam: 'warehouse-scm-cltd-exam',
      certs: ['ascm-cltd', 'ascm-cpim'],
    }),
  },
  {
    slug: 'transportation-distribution',
    titleVi: 'Transportation & Distribution – Vận tải & TMS',
    titleEn: 'Transportation & Distribution (TMS)',
    category: 'CORE',
    icon: 'Truck',
    accentColor: 'signal',
    descriptionVi: 'Quản trị vận tải đường bộ, đường sắt, thủy nội địa, đa phương thức, lập tuyến đường, điều phối đội xe, last-mile delivery, TMS và đo lường OTIF.',
    descriptionEn: 'Road, rail, inland waterway, multimodal transport, route planning, fleet dispatch, last-mile delivery, TMS, and OTIF.',
    targetRoles: ['Fleet Dispatcher', 'Transport Planner', 'Distribution Supervisor', 'TMS Analyst'],
    estimatedWeeks: 12,
    orderIndex: 6,
    stages: buildSevenStages({
      domainVi: 'Vận tải & Phân phối',
      domainEn: 'Transportation & Distribution',
      baseLessons: ['road-rail-multimodal-transport', 'transport-tms-multimodal-otif', 'digital-green-logistics-esg'],
      labs: ['transport-tms-lab', 'ocean-shipping-ops-lab'],
      cases: ['tr-late-delivery-capacity'],
      exam: 'warehouse-scm-cltd-exam',
      certs: ['ascm-cltd', 'cilt-diploma'],
    }),
  },
  {
    slug: 'procurement-purchasing',
    titleVi: 'Procurement & Purchasing – Thu mua & SRM',
    titleEn: 'Procurement & Strategic Sourcing',
    category: 'CORE',
    icon: 'Handshake',
    accentColor: 'purple',
    descriptionVi: 'Quy trình PR–PO, RFI/RFQ/RFP, lựa chọn và đánh giá nhà cung cấp, đàm phán thương mại, quản trị hợp đồng, Total Cost of Ownership (TCO) và KPI thu mua.',
    descriptionEn: 'PR-to-PO, RFI/RFQ/RFP, supplier evaluation, negotiation, contract management, TCO, and procurement KPIs.',
    targetRoles: ['Purchasing Officer', 'Buyer / Sourcing Specialist', 'SRM Manager', 'Category Manager'],
    estimatedWeeks: 13,
    orderIndex: 7,
    stages: buildSevenStages({
      domainVi: 'Thu mua & Nhà cung cấp',
      domainEn: 'Procurement & Purchasing',
      baseLessons: ['procurement-sourcing-tco', 'international-sales-contract-lc', 'incoterms-2020-mastery'],
      labs: ['freight-quotation-lab', 'scm-planning-lab'],
      cases: ['sc-demand-spike-shortage'],
      exam: 'integrated-case-examination',
      certs: ['fiata-higher-diploma-scm', 'ascm-cscp'],
    }),
  },
  {
    slug: 'supply-chain-planning',
    titleVi: 'Supply Chain Planning & Management – Hoạch định SCM',
    titleEn: 'Supply Chain Planning & Management',
    category: 'CORE',
    icon: 'Network',
    accentColor: 'teal',
    descriptionVi: 'Dự báo nhu cầu, S&OP, MPS, MRP, tối ưu tồn kho (EOQ, Safety Stock, ROP), DRP, hoạch định năng lực, quản trị rủi ro và phân tích chuỗi cung ứng.',
    descriptionEn: 'Demand forecasting, S&OP, MPS, MRP, EOQ/Safety Stock/ROP optimization, DRP, risk management, and SC analytics.',
    targetRoles: ['Demand Planner', 'Supply Planner', 'Material Planner', 'Supply Chain Manager'],
    estimatedWeeks: 18,
    orderIndex: 8,
    stages: buildSevenStages({
      domainVi: 'Hoạch định & Quản trị SCM',
      domainEn: 'Supply Chain Planning & Management',
      baseLessons: ['demand-planning-eoq-mrp', 'warehouse-wms-fifo-fefo', 'procurement-sourcing-tco', 'digital-green-logistics-esg'],
      labs: ['scm-planning-lab', 'enterprise-3pl-capstone-lab'],
      cases: ['sc-demand-spike-shortage', 'wh-inventory-variance-fefo'],
      exam: 'integrated-case-examination',
      certs: ['ascm-cscp', 'ascm-cpim', 'fiata-higher-diploma-scm'],
    }),
  },

  // 11 SPECIALIZED EXTENDED ROADMAPS (Section 4.9)
  ...[
    { slug: 'ecommerce-logistics', vi: 'E-commerce Logistics', en: 'E-commerce Logistics', icon: 'ShoppingBag', desc: 'Fulfillment đơn hàng TMĐT, Dark Store, hoàn trả COD, Last-mile nhanh & cross-border e-commerce.' },
    { slug: 'cold-chain-logistics', vi: 'Cold Chain Logistics', en: 'Cold Chain Logistics', icon: 'Snowflake', desc: 'Bảo quản lạnh GDP/HACCP, Reefer Container, cảm biến nhiệt độ IoT và quản lý FEFO thực phẩm/dược.' },
    { slug: 'dangerous-goods-logistics', vi: 'Dangerous Goods Logistics', en: 'Dangerous Goods Logistics', icon: 'Flame', desc: '9 nhóm hàng nguy hiểm, IMDG Code, IATA DGR, ADR, đóng gói UN và chứng từ DGD.' },
    { slug: 'project-logistics', vi: 'Project Logistics (Hàng Dự án)', en: 'Project Cargo & OOG Logistics', icon: 'Construction', desc: 'Hàng quá khổ quá tải (OOG), tàu Breakbulk/Ro-Ro, Open Top/Flat Rack và khảo sát tuyến đường.' },
    { slug: 'contract-logistics', vi: 'Contract Logistics', en: 'Contract Logistics', icon: 'FileSignature', desc: 'Thiết kế giải pháp kho vận dài hạn, SLA, Open-book pricing và vận hành trung tâm phân phối.' },
    { slug: '3pl-4pl-operations', vi: '3PL & 4PL Control Tower', en: '3PL & 4PL Management', icon: 'Layers', desc: 'Mô hình thuê ngoài 1PL–5PL, quản trị Control Tower tích hợp dữ liệu đa nhà vận chuyển.' },
    { slug: 'reverse-logistics', vi: 'Reverse Logistics (Logistics Ngược)', en: 'Reverse Logistics & Circularity', icon: 'RotateCcw', desc: 'Thu hồi hàng lỗi, RMA, tái chế, tái đóng gói và kinh tế tuần hoàn trong chuỗi cung ứng.' },
    { slug: 'international-trade-compliance', vi: 'International Trade Compliance', en: 'International Trade Compliance', icon: 'ShieldCheck', desc: 'Quản trị tuân thủ FTA (EVFTA, CPTPP, RCEP), kiểm tra sau thông quan, AEO và C-TPAT.' },
    { slug: 'sustainable-logistics', vi: 'Sustainable Logistics (ESG)', en: 'Sustainable & Green Logistics', icon: 'Leaf', desc: 'Đo lường phát thải carbon Scope 3 (ISO 14083), chuyển dịch modal và chiến lược Net Zero.' },
    { slug: 'logistics-data-analytics', vi: 'Logistics Data Analytics', en: 'Logistics Data Analytics', icon: 'BarChart3', desc: 'KPI OTIF, MAPE, Days of Supply, phân tích chi phí vận tải và dự báo bằng dữ liệu.' },
    { slug: 'digital-supply-chain', vi: 'Digital Supply Chain', en: 'Digital Supply Chain', icon: 'Cpu', desc: 'Tích hợp ERP–WMS–TMS–FMS, EDI/API, vận đơn điện tử eFBL/e-AWB, IoT và Digital Twin.' },
  ].map((s, idx) => ({
    slug: s.slug,
    titleVi: s.vi,
    titleEn: s.en,
    category: 'SPECIALIZED' as const,
    icon: s.icon,
    accentColor: idx % 2 === 0 ? 'teal' : 'navy',
    descriptionVi: s.desc,
    descriptionEn: s.desc,
    targetRoles: [`${s.en} Specialist`, 'Supply Chain Consultant'],
    estimatedWeeks: 8,
    orderIndex: 9 + idx,
    stages: buildSevenStages({
      domainVi: s.vi,
      domainEn: s.en,
      baseLessons:
        s.slug === 'dangerous-goods-logistics'
          ? ['dangerous-goods-safety-security']
          : s.slug === 'sustainable-logistics' || s.slug === 'digital-supply-chain'
            ? ['digital-green-logistics-esg']
            : ['ocean-freight-fcl-lcl-bl', 'warehouse-wms-fifo-fefo', 'demand-planning-eoq-mrp'],
      labs: ['enterprise-3pl-capstone-lab'],
      cases: ['sc-demand-spike-shortage'],
      exam: 'integrated-case-examination',
      certs: ['fiata-diploma', 'ascm-cscp'],
    }).slice(0, 5),
  })),
];

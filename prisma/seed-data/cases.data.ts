import type { CaseDecisionNode, CaseRubricKeyword, CaseRubricWeight } from '../../src/lib/case-grader';

export interface CaseSeed {
  slug: string;
  code: string;
  domain: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  titleVi: string;
  titleEn: string;
  contextVi: string;
  learnerRoleVi: string;
  objectives: string[];
  inputData: Record<string, unknown>;
  problemTriggerVi: string;
  decisionNodes: CaseDecisionNode[];
  optimalSolutionVi: string;
  takeaways: string[];
  rubricWeights: CaseRubricWeight[];
  rubricKeywords: CaseRubricKeyword[];
  relatedLessonSlug: string;
  relatedLabSlug: string;
  estimatedMinutes: number;
  xpReward: number;
}

export const CASES_DATA: CaseSeed[] = [
  {
    slug: 'ff-blank-sailing-delay',
    code: 'CASE-FF-01',
    domain: 'Freight Forwarding',
    level: 'INTERMEDIATE',
    titleVi: 'Hãng tàu thông báo Blank Sailing trước hạn giao L/C 5 ngày',
    titleEn: 'Carrier Blank Sailing Threatening L/C Latest Shipment Date',
    contextVi: 'Bạn là Senior Customer Service của công ty Forwarder hạng trung tại TP.HCM. Khách hàng thân thiết xuất khẩu 2×40\'HC hàng gia dụng sang Rotterdam theo điều kiện CFR Incoterms® 2020, thanh toán bằng L/C có Latest Shipment Date là ngày 24/06.',
    learnerRoleVi: 'Senior Freight Operations & Customer Service Specialist',
    objectives: [
      'Bảo vệ quyền lợi thanh toán L/C cho khách hàng (tránh bất hợp lệ giao hàng trễ)',
      'Đánh giá cân bằng chi phí phụ trội vs rủi ro phạt hợp đồng',
      'Giao tiếp minh bạch, kịp thời và xác nhận bằng văn bản',
    ],
    inputData: {
      shipment: '2×40\'HC Household Goods · VNSGN → NLRTM · CFR Rotterdam',
      lcConstraint: 'Latest Shipment Date: 24/06 (Phạt $1,200/lô nếu phải sửa đổi L/C + mất uy tín)',
      originalVessel: 'MV OCEAN NOVA (ETD 20/06) — Hãng tàu vừa hủy chuyến (Blank Sailing)',
      optionsSummary: 'A: Feeder sớm 21/06 kết nối Singapore (+$300/cont) | B: Chờ tàu sau 27/06 ($0 phụ thu) | C: Tự ý book tàu khác không báo khách',
    },
    problemTriggerVi: 'Sáng 18/06, hãng tàu gửi thông báo Blank Sailing do thời tiết và tắc nghẽn cảng. Nếu chuyển sang chuyến trực tiếp tuần kế tiếp (ETD 27/06), ngày On-board trên B/L sẽ trễ 3 ngày so với L/C!',
    decisionNodes: [
      {
        id: 'node_1',
        questionVi: 'Quyết định 1: Bạn sẽ xử lý lịch tàu và chi phí phát sinh như thế nào?',
        options: [
          {
            id: 'opt_a',
            labelVi: 'Trình bày 2 phương án (Feeder 21/06 +$600 vs Chờ 27/06 trễ L/C) kèm phân tích rủi ro để khách duyệt bằng văn bản ngay trong sáng 18/06.',
            consequenceVi: 'Chính xác tuyệt đối! Khách hiểu rõ thiệt hại sửa L/C ($1,200 + trễ dòng tiền) cao hơn gấp đôi phụ phí Feeder ($600), duyệt ngay phương án Feeder và đánh giá cao sự chuyên nghiệp.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, costImpact: 95, compliance: 100, customerService: 100, timeEfficiency: 95 },
          },
          {
            id: 'opt_b',
            labelVi: 'Giữ nguyên lịch chờ tàu 27/06 để khỏi mất phụ phí $600 và báo khách sau khi tàu rời bến.',
            consequenceVi: 'Sai lầm nghiêm trọng! Trễ Latest Shipment Date làm bộ chứng từ bất hợp lệ L/C, ngân hàng từ chối thanh toán hoặc khách mất >$1,200 phí sửa L/C.',
            score: 20,
            isOptimal: false,
            criteriaImpacts: { accuracy: 30, costImpact: 25, compliance: 15, customerService: 10, timeEfficiency: 30 },
          },
          {
            id: 'opt_c',
            labelVi: 'Tự ý chi $600 đổi sang Feeder sớm để kịp L/C nhưng không xin xác nhận khách trước.',
            consequenceVi: 'Kịp tiến độ L/C nhưng vi phạm quy trình thương mại: khách có thể từ chối thanh toán khoản $600 phát sinh không có phê duyệt bằng văn bản.',
            score: 55,
            isOptimal: false,
            criteriaImpacts: { accuracy: 65, costImpact: 50, compliance: 45, customerService: 50, timeEfficiency: 90 },
          },
        ],
      },
      {
        id: 'node_2',
        questionVi: 'Quyết định 2: Cần kiểm tra ngay chứng từ/ràng buộc nào khi chuyển sang đi Feeder qua Singapore?',
        options: [
          {
            id: 'opt_t1',
            labelVi: 'Kiểm tra điều khoản Transshipment (có được phép chuyển tải trên L/C không), Closing Time mới và nộp lại VGM/SI.',
            consequenceVi: 'Chuẩn nghiệp vụ UCP 600 & SOLAS! Phát hiện sớm nếu L/C ghi "Transshipment Prohibited" và tránh rớt cont do đổi Cut-off.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, compliance: 100, customerService: 95, timeEfficiency: 90, costImpact: 90 },
          },
          {
            id: 'opt_t2',
            labelVi: 'Chỉ cần xin lại số Booking mới, giữ nguyên B/L nháp cũ.',
            consequenceVi: 'Rủi ro cao! Tên tàu/số chuyến (Vessel/Voyage) thay đổi và có thể vi phạm điều khoản chuyển tải của L/C.',
            score: 30,
            isOptimal: false,
            criteriaImpacts: { accuracy: 25, compliance: 20, customerService: 35, timeEfficiency: 40, costImpact: 40 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Thông báo khẩn bằng email & gọi điện ngay trong ngày 18/06, đưa bảng so sánh tài chính ($600 Feeder vs $1,200+ rủi ro L/C), xác nhận L/C cho phép Transshipment theo UCP 600, xin phê duyệt văn bản, cập nhật SI/VGM và phát hành Booking xác nhận mới.',
    takeaways: [
      'Luôn kiểm tra "Latest Shipment Date" và "Transshipment Allowed" trước khi đổi lịch tàu.',
      'Mọi phụ phí ngoài báo giá gốc bắt buộc có phê duyệt bằng văn bản (Email/PO) từ khách hàng.',
    ],
    rubricWeights: [
      { criterionKey: 'compliance', labelVi: 'Tuân thủ L/C & Quy trình', labelEn: 'Compliance', weightPct: 25, descriptionVi: 'Đảm bảo đúng UCP 600 và phê duyệt chi phí.' },
      { criterionKey: 'costImpact', labelVi: 'Hiệu quả Chi phí', labelEn: 'Cost Impact', weightPct: 20, descriptionVi: 'So sánh thiệt hại phát sinh thực tế.' },
      { criterionKey: 'customerService', labelVi: 'Dịch vụ Khách hàng', labelEn: 'Customer Service', weightPct: 20, descriptionVi: 'Giao tiếp chủ động và minh bạch.' },
      { criterionKey: 'accuracy', labelVi: 'Phân tích & Chính xác', labelEn: 'Accuracy & Analysis', weightPct: 20, descriptionVi: 'Nhận diện đủ ràng buộc chứng từ/VGM.' },
      { criterionKey: 'timeEfficiency', labelVi: 'Tốc độ Xử lý', labelEn: 'Response Speed', weightPct: 15, descriptionVi: 'Hành động kịp trước mốc Cut-off.' },
    ],
    rubricKeywords: [
      { criterionKey: 'compliance', keywords: ['transshipment', 'ucp', 'l/c', 'van ban', 'phe duyet'], labelVi: 'Đề cập điều khoản Transshipment / xác nhận văn bản' },
      { criterionKey: 'accuracy', keywords: ['vgm', 'si', 'cut-off', 'closing', 'vessel'], labelVi: 'Nhắc cập nhật VGM/SI/Closing Time' },
      { criterionKey: 'costImpact', keywords: ['600', '1200', '1,200', 'chi phi', 'so sanh'], labelVi: 'So sánh chi phí $600 vs rủi ro sửa L/C $1,200' },
    ],
    relatedLessonSlug: 'international-sales-contract-lc',
    relatedLabSlug: 'ocean-shipping-ops-lab',
    estimatedMinutes: 20,
    xpReward: 100,
  },
  {
    slug: 'ff-incomplete-rfq-demdet',
    code: 'CASE-FF-02',
    domain: 'Freight Forwarding',
    level: 'BEGINNER',
    titleVi: 'Khách hàng hỏi báo giá thiếu thông tin & khiếu nại phí DEM/DET',
    titleEn: 'Incomplete RFQ Handling & DEM/DET Dispute',
    contextVi: 'Khách hàng SME lần đầu nhập khẩu thiết bị từ Thượng Hải về Cát Lái nhắn Zalo vỏn vẹn: "Báo giá gấp vận chuyển máy về Việt Nam hết bao nhiêu? Đợt trước tôi bị hãng tàu thu thêm 8 triệu phí lưu cont rất vô lý!"',
    learnerRoleVi: 'Junior Sales & Freight Pricing Executive',
    objectives: [
      'Thu thập đủ bộ thông tin 5W1H tối thiểu trước khi chốt giá',
      'Giải thích rõ sự khác biệt giữa DEM, DET và Storage để xây dựng niềm tin',
    ],
    inputData: {
      customerMsg: 'Báo giá nhập máy từ Shanghai về VN, không rõ cân nặng, kích thước hay Incoterms.',
      disputeNote: 'Đợt trước cont nằm bãi Cát Lái 12 ngày (Free time chỉ có 7 ngày).',
    },
    problemTriggerVi: 'Nếu báo giá "đại khái" khi thiếu HS Code, kích thước, trọng lượng và Incoterms, rất dễ phát sinh lỗ nặng hoặc tranh chấp hóa đơn sau này.',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Bạn cần hỏi bổ sung nhóm thông tin nào trước khi ra báo giá chính thức?',
        options: [
          {
            id: 'a',
            labelVi: 'Hỏi đủ: Điều kiện Incoterms (EXW/FOB/CIF), tên hàng & HS Code, số kiện/kích thước/GW, cảng đi–đích cụ thể, hàng DG hay thường và Cargo Ready Date.',
            consequenceVi: 'Chuẩn quy trình Sales/Pricing! Đủ dữ liệu để tư vấn LCL vs FCL, kiểm tra giấy phép nhập khẩu và xin Free Time phù hợp.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, customerService: 100, compliance: 95, costImpact: 95 },
          },
          {
            id: 'b',
            labelVi: 'Gửi ngay giá cước container 20\'GP thấp nhất thị trường để chốt khách trước rồi tính phụ phí sau.',
            consequenceVi: 'Dễ mất uy tín! Hàng có thể là quá khổ, cần kiểm tra chuyên ngành hoặc thực tế chỉ 2 CBM đi LCL rẻ hơn nhiều.',
            score: 25,
            isOptimal: false,
            criteriaImpacts: { accuracy: 20, customerService: 25, compliance: 30, costImpact: 20 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Hỏi lại theo checklist chuẩn RFQ (Incoterms, Commodity/HS, Dims/GW, POL/POD, Ready Date) đồng thời giải thích 8 triệu đợt trước là phí DEM (quá hạn 5 ngày lưu bãi trong cảng) và chủ động đề xuất xin 14 ngày Free DEM/DET combined cho lô mới.',
    takeaways: [
      'Không bao giờ chốt giá "All-in" nếu chưa rõ kích thước, trọng lượng và điều kiện Incoterms.',
      'Chủ động xin gia hạn Free Time ngay từ khâu Booking để bảo vệ khách hàng.',
    ],
    rubricWeights: [
      { criterionKey: 'accuracy', labelVi: 'Đầy đủ Thông tin Kỹ thuật', labelEn: 'Technical Accuracy', weightPct: 35, descriptionVi: 'Bao phủ các trường RFQ cốt lõi.' },
      { criterionKey: 'customerService', labelVi: 'Tư vấn Khách hàng', labelEn: 'Customer Advisory', weightPct: 35, descriptionVi: 'Giải thích rõ DEM/DET/Storage.' },
      { criterionKey: 'costImpact', labelVi: 'Phòng ngừa Phụ phí', labelEn: 'Cost Prevention', weightPct: 15, descriptionVi: 'Đề xuất xin Free Time.' },
      { criterionKey: 'compliance', labelVi: 'Kiểm tra Pháp lý', labelEn: 'Compliance', weightPct: 15, descriptionVi: 'Hỏi HS code / hàng đặc biệt.' },
    ],
    rubricKeywords: [
      { criterionKey: 'customerService', keywords: ['dem', 'det', 'free time', 'luu bai'], labelVi: 'Giải thích đúng DEM/DET và đề xuất xin thêm Free Time' },
      { criterionKey: 'accuracy', keywords: ['incoterm', 'cbm', 'kich thuoc', 'hs'], labelVi: 'Checklist hỏi đủ Incoterms, kích thước/CBM, HS Code' },
    ],
    relatedLessonSlug: 'ocean-freight-fcl-lcl-bl',
    relatedLabSlug: 'freight-quotation-lab',
    estimatedMinutes: 15,
    xpReward: 80,
  },
  {
    slug: 'ie-invoice-pl-discrepancy',
    code: 'CASE-IE-01',
    domain: 'Import-Export',
    level: 'BEGINNER',
    titleVi: 'Sai lệch số lượng và Consignee giữa Commercial Invoice & Packing List',
    titleEn: 'Commercial Invoice vs Packing List & B/L Discrepancy',
    contextVi: 'Trước khi nộp hồ sơ thông quan xuất khẩu, nhân viên kiểm tra phát hiện Commercial Invoice ghi 1,000 thùng ($50,000) nhưng Packing List ghi 1,050 thùng và tên Consignee viết sai 1 ký tự so với hợp đồng L/C.',
    learnerRoleVi: 'Import-Export Documentation Officer',
    objectives: [
      'Phát hiện tất cả sai lệch giữa CI, P/L, B/L và L/C',
      'Xử lý sửa đổi trước khi hàng lên tàu / truyền tờ khai',
    ],
    inputData: {
      invoice: '1,000 cartons · USD 50,000 · Consignee: ABC TRADING GMBH',
      packingList: '1,050 cartons · Gross 10,500 kg · Consignee: ABC TRADINGS GMBH',
    },
    problemTriggerVi: 'Nếu để nguyên bộ chứng từ lệch này nộp ngân hàng L/C và cơ quan Hải quan, lô hàng sẽ bị phạt bất hợp lệ L/C (Discrepancy fee $75–$120) và tắc thông quan!',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Bước đầu tiên bạn phải làm là gì?',
        options: [
          {
            id: 'a',
            labelVi: 'Tạm dừng phát hành chứng từ gốc, đối chiếu thực tế đóng hàng tại kho/xưởng và đồng bộ lại số thùng + chính tả Consignee trên CI, P/L, SI/B/L theo đúng L/C.',
            consequenceVi: 'Xử lý triệt để gốc rễ! Ngăn ngừa rủi ro sai tờ khai hải quan và bảo đảm thanh toán L/C suôn sẻ.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, compliance: 100, costImpact: 95, customerService: 95 },
          },
          {
            id: 'b',
            labelVi: 'Cứ nộp ngân hàng và hải quan trước, khi nào bị báo lỗi mới làm đơn xin sửa.',
            consequenceVi: 'Tốn phí sửa đổi B/L (amendment fee), phí bất hợp lệ L/C và có nguy cơ bị xử phạt vi phạm hành chính hải quan.',
            score: 15,
            isOptimal: false,
            criteriaImpacts: { accuracy: 15, compliance: 10, costImpact: 15, customerService: 20 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Kiểm đếm xác minh thực tế số thùng (1,000 hay 1,050) từ phiếu xuất kho/tally sheet, kiểm tra từng ký tự tên Consignee khớp chính xác L/C (UCP 600), sau đó sửa đồng bộ CI, P/L, SI, Draft B/L và C/O trước khi ký phát hành.',
    takeaways: [
      'Quy tắc 3 đồng nhất: Số lượng, trọng lượng, mô tả hàng hóa và tên các bên phải khớp tuyệt đối giữa CI – P/L – B/L – C/O – Tờ khai.',
    ],
    rubricWeights: [
      { criterionKey: 'accuracy', labelVi: 'Đối chiếu Dữ liệu', labelEn: 'Data Cross-check', weightPct: 35, descriptionVi: 'Phát hiện hết lệch số lượng & ký tự.' },
      { criterionKey: 'compliance', labelVi: 'Tuân thủ UCP 600 & Hải quan', labelEn: 'Compliance', weightPct: 35, descriptionVi: 'Ngăn bất hợp lệ L/C.' },
      { criterionKey: 'costImpact', labelVi: 'Tiết kiệm Phí sửa đổi', labelEn: 'Cost Avoidance', weightPct: 30, descriptionVi: 'Tránh phí sửa B/L và lưu bãi.' },
    ],
    rubricKeywords: [
      { criterionKey: 'accuracy', keywords: ['tally', 'kho', 'so luong', '1000', '1050'], labelVi: 'Đối chiếu thực tế phiếu xuất kho / tally sheet' },
      { criterionKey: 'compliance', keywords: ['ucp', 'l/c', 'dong bo', 'consignee'], labelVi: 'Đồng bộ khớp L/C trước khi phát hành' },
    ],
    relatedLessonSlug: 'international-sales-contract-lc',
    relatedLabSlug: 'export-documentation-lab',
    estimatedMinutes: 15,
    xpReward: 80,
  },
  {
    slug: 'ie-wrong-hs-co-rejection',
    code: 'CASE-IE-02',
    domain: 'Customs',
    level: 'ADVANCED',
    titleVi: 'Nguy cơ bác C/O ưu đãi do khác biệt mã HS 6 số (Bài tập mô phỏng)',
    titleEn: 'HS Code Mismatch & Preferential C/O Risk (Simulated)',
    contextVi: 'Lô hàng linh kiện nhập khẩu từ Hàn Quốc kèm C/O Form VK có mã HS 8504.40, nhưng bộ phận khai báo Hải quan tại Việt Nam dự kiến áp mã 8543.70 với thuế suất cao hơn 10%.',
    learnerRoleVi: 'Customs Compliance Specialist',
    objectives: [
      'Hiểu quy tắc xử lý khác biệt mã HS trên C/O theo thông lệ WCO & Thông tư hướng dẫn',
      'Trình bày giải pháp tuân thủ pháp lý, không tự ý sửa thông tin khai gian',
    ],
    inputData: {
      coIssued: 'C/O Form VK (Korea → Vietnam) ghi HS 8504.40.90',
      proposedHs: 'Doanh nghiệp dự kiến khai HS 8543.70.90 theo tài liệu kỹ thuật catalogue mới',
      taxDiff: 'Chênh lệch thuế ưu đãi ~85,000,000 VND',
    },
    problemTriggerVi: 'Nếu giữ nguyên C/O lệch mã HS mà không giải trình hoặc xác minh lại xuất xứ, cơ quan Hải quan có thể tạm bác ưu đãi thuế và ấn định thuế.',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Phương án xử lý chuẩn mực và tuân thủ nhất?',
        options: [
          {
            id: 'a',
            labelVi: 'Kiểm tra lại bản chất kỹ thuật (6 quy tắc GRI của WCO) để chốt mã HS đúng nhất; đồng thời đề nghị nhà xuất khẩu xin cấp lại/xác nhận C/O khớp hoặc thực hiện nộp thuế bảo đảm trong lúc chờ giải trình theo quy định hiện hành.',
            consequenceVi: 'Chuẩn tuân thủ! Giảm rủi ro truy thu/phạt chậm nộp và bảo vệ hồ sơ kiểm tra sau thông quan.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { compliance: 100, accuracy: 100, costImpact: 85, customerService: 90 },
          },
          {
            id: 'b',
            labelVi: 'Cố tình khai mã HS 8504.40 theo C/O dù biết sai bản chất kỹ thuật hàng hóa để được hưởng thuế 0%.',
            consequenceVi: 'Vi phạm nghiêm trọng quy định phân loại hàng hóa! Nguy cơ bị ấn định thuế và xử phạt khi kiểm tra sau thông quan (KTSTQ).',
            score: 10,
            isOptimal: false,
            criteriaImpacts: { compliance: 0, accuracy: 15, costImpact: 20, customerService: 20 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Phân loại lại hàng theo catalogue thực tế & 6 quy tắc tổng quát (GRI) của WCO HS 2022. Nếu khác mã HS nhưng bản chất hàng vẫn đúng xuất xứ, làm việc với nhà cung cấp xác nhận lại C/O (Form VK sửa đổi/cấp sau) và tham chiếu quy định hiện hành của Cục Hải quan trước khi áp dụng.',
    takeaways: [
      'Không bao giờ áp mã HS chỉ để "ép" thuế suất thấp — luôn dựa trên cấu tạo, công dụng và quy tắc GRI.',
      'Mọi tình huống hải quan cần đối chiếu văn bản hiệu lực mới nhất từ Cục Hải quan.',
    ],
    rubricWeights: [
      { criterionKey: 'compliance', labelVi: 'Tuân thủ Pháp luật', labelEn: 'Legal Compliance', weightPct: 45, descriptionVi: 'Áp dụng đúng GRI và không khai gian.' },
      { criterionKey: 'accuracy', labelVi: 'Độ chính xác Kỹ thuật', labelEn: 'Classification Accuracy', weightPct: 30, descriptionVi: 'Căn cứ catalogue và thông lệ WCO.' },
      { criterionKey: 'costImpact', labelVi: 'Quản trị Rủi ro Thuế', labelEn: 'Tax Risk Management', weightPct: 25, descriptionVi: 'Phương án xử lý C/O bảo toàn ưu đãi hợp pháp.' },
    ],
    rubricKeywords: [
      { criterionKey: 'compliance', keywords: ['gri', 'catalogue', 'kiem tra sau thong quan', 'xac minh', 'c/o'], labelVi: 'Áp dụng quy tắc GRI & xác minh/cấp lại C/O' },
    ],
    relatedLessonSlug: 'vietnam-customs-clearance-tt39',
    relatedLabSlug: 'customs-clearance-lab',
    estimatedMinutes: 25,
    xpReward: 120,
  },
  {
    slug: 'wh-inventory-variance-fefo',
    code: 'CASE-WH-01',
    domain: 'Warehouse',
    level: 'INTERMEDIATE',
    titleVi: 'Lệch tồn kho WMS & Phát hiện lô hàng thực phẩm sắp hết hạn',
    titleEn: 'WMS Inventory Discrepancy & Near-Expiry Crisis',
    contextVi: 'Trong đợt kiểm kê Cycle Count kho phân phối FMCG, hệ thống WMS báo còn 500 thùng sữa hạt (Lot A HSD 25 ngày tới) nhưng trên kệ thực tế chỉ còn 380 thùng, trong khi ở góc kệ C lại có 120 thùng Lot A chưa được quét put-away đúng bin.',
    learnerRoleVi: 'Warehouse Operations Supervisor',
    objectives: [
      'Khôi phục độ chính xác tồn kho hệ thống WMS (IRA)',
      'Đẩy nhanh tiêu thụ/xuất kho theo FEFO tránh hủy hàng',
      'Khắc phục nguyên nhân gốc quy trình put-away bằng 5S/Kaizen',
    ],
    inputData: {
      systemStock: '500 thùng (Bin A-02-01)',
      actualCounted: '380 thùng (Bin A-02-01) + 120 thùng (đặt nhầm góc kệ C-08-02)',
      expiryAlert: 'Còn 25 ngày hết hạn sử dụng',
    },
    problemTriggerVi: 'Nhân viên ca đêm put-away sai vị trí và quên quét barcode xác nhận, dẫn đến nguy cơ hệ thống không tìm thấy 120 thùng Lot A để xuất theo FEFO.',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Bạn xử lý ngay lô 120 thùng tìm thấy ở góc kệ C như thế nào?',
        options: [
          {
            id: 'a',
            labelVi: 'Lập biên bản kiểm kê điều chỉnh vị trí Bin trên WMS (Transfer Bin C → A), khóa xuất Lot mới và ưu tiên xuất ngay 120 thùng Lot A theo FEFO, đồng thời rà soát quy trình bắt buộc quét barcode khi put-away.',
            consequenceVi: 'Xử lý xuất sắc cả ngắn hạn (tránh hủy hàng hết hạn, cân bằng tồn) lẫn dài hạn (sửa lỗi gốc quy trình WMS).',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, costImpact: 100, compliance: 95, customerService: 95 },
          },
          {
            id: 'b',
            labelVi: 'Tạm trừ âm 120 thùng trên hệ thống cho khớp số kệ A rồi để kệ C tự xử lý sau.',
            consequenceVi: 'Sai nguyên tắc kế toán kho! Che giấu lỗi và làm hỏng 120 thùng hàng sắp hết hạn.',
            score: 15,
            isOptimal: false,
            criteriaImpacts: { accuracy: 10, costImpact: 10, compliance: 10, customerService: 25 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Kiểm đếm và xác minh chất lượng 120 thùng, cập nhật giao dịch Bin-to-Bin Transfer trên WMS, gán trạng thái Priority Pick (FEFO) trước khi hết hạn, đào tạo lại thao tác RF Scanner bắt buộc và triển khai kiểm soát 5S.',
    takeaways: [
      'Chênh lệch tồn kho phải truy vết gốc rễ (Root Cause Analysis) trước khi điều chỉnh số liệu trên WMS.',
    ],
    rubricWeights: [
      { criterionKey: 'accuracy', labelVi: 'Kiểm soát Tồn kho', labelEn: 'Inventory Accuracy', weightPct: 35, descriptionVi: 'Transfer bin chuẩn, không xóa số liệu.' },
      { criterionKey: 'costImpact', labelVi: 'Giảm Hủy hàng', labelEn: 'Waste Reduction', weightPct: 35, descriptionVi: 'Áp dụng FEFO cứu 120 thùng hàng.' },
      { criterionKey: 'compliance', labelVi: 'Cải tiến Quy trình', labelEn: 'Process Fix', weightPct: 30, descriptionVi: 'Khắc phục lỗi RF scan / 5S.' },
    ],
    rubricKeywords: [
      { criterionKey: 'costImpact', keywords: ['fefo', 'bin', 'transfer', 'barcode', 'rf', '5s'], labelVi: 'Cập nhật chuyển Bin, ưu tiên FEFO và siết quét barcode' },
    ],
    relatedLessonSlug: 'warehouse-wms-fifo-fefo',
    relatedLabSlug: 'warehouse-wms-lab',
    estimatedMinutes: 15,
    xpReward: 90,
  },
  {
    slug: 'tr-late-delivery-capacity',
    code: 'CASE-TR-01',
    domain: 'Transportation',
    level: 'INTERMEDIATE',
    titleVi: 'Xe tải hỏng giữa tuyến & Thiếu tải trọng mùa cao điểm',
    titleEn: 'Vehicle Breakdown & Peak-Season Capacity Disruption',
    contextVi: 'Lô hàng FMCG 10 tấn phải giao vào kho siêu thị trước 17:00 để kịp slot nhận hàng (phạt trễ slot $300 + trả hàng). Lúc 11:00, xe 10T gặp sự cố động cơ cách điểm giao 60 km.',
    learnerRoleVi: 'Fleet & TMS Dispatcher',
    objectives: [
      'Bảo toàn slot giao hàng siêu thị bằng phương án chuyển tải (Transload) kịp thời',
      'Kiểm soát chi phí thuê xe ngoài (Spot Market)',
    ],
    inputData: {
      remainingDistance: '60 km',
      cargo: '10 MT FMCG (20 pallets)',
      deadline: '17:00 (còn 6 tiếng)',
      backupOptions: 'Thuê gấp 2 xe 5T gần nhất (+2.8tr VND, kịp 15:30) vs Chờ sửa xe (kịp 21:00, mất slot phạt $300 ≈ 7.5tr VND)',
    },
    problemTriggerVi: 'Cần quyết định nhanh trong 15 phút để cứu chỉ số OTIF và tránh phạt slot siêu thị.',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Lựa chọn điều phối tối ưu?',
        options: [
          {
            id: 'a',
            labelVi: 'Điều ngay 2 xe 5T backup sang chuyển tải (cross-dock/transload), niêm phong biên bản kiểm đếm số lượng và báo trước kho siêu thị ETA mới.',
            consequenceVi: 'Chi phí thuê ngoài 2.8tr thấp hơn nhiều so với phí phạt slot 7.5tr và bảo vệ thành công OTIF của khách hàng!',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { costImpact: 100, timeEfficiency: 100, customerService: 100, accuracy: 95 },
          },
          {
            id: 'b',
            labelVi: 'Chờ sửa xe chính để không tốn thêm tiền thuê xe ngoài.',
            consequenceVi: 'Đến 21:00 siêu thị đóng cổng nhận hàng, mất thêm phí lưu ca đêm và bị phạt slot 7.5tr VND.',
            score: 20,
            isOptimal: false,
            criteriaImpacts: { costImpact: 20, timeEfficiency: 15, customerService: 15, accuracy: 40 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Kích hoạt quy trình BCP vận tải: thuê spot 2×5T cách hiện trường gần nhất, kiểm đếm & chụp ảnh tình trạng pallet khi chuyển tải (tránh khiếu nại hỏng hàng), cập nhật TMS & thông báo ETA chủ động cho kho nhận.',
    takeaways: [
      'Luôn chuẩn bị danh sách nhà xe dự phòng (Backup Carriers) cho mùa cao điểm.',
    ],
    rubricWeights: [
      { criterionKey: 'timeEfficiency', labelVi: 'Đúng hạn OTIF', labelEn: 'OTIF Protection', weightPct: 35, descriptionVi: 'Đảm bảo giao trước 17:00.' },
      { criterionKey: 'costImpact', labelVi: 'Tối ưu Chi phí Phạt', labelEn: 'Net Cost Control', weightPct: 35, descriptionVi: '2.8tr thuê ngoài < 7.5tr phạt.' },
      { criterionKey: 'customerService', labelVi: 'Truyền thông Chủ động', labelEn: 'Communication', weightPct: 30, descriptionVi: 'Báo ETA và lập biên bản chuyển tải.' },
    ],
    rubricKeywords: [
      { criterionKey: 'customerService', keywords: ['otif', 'slot', 'bien ban', 'transload', 'chuyen tai', 'eta'], labelVi: 'Nhắc biên bản chuyển tải và bảo toàn OTIF' },
    ],
    relatedLessonSlug: 'transport-tms-multimodal-otif',
    relatedLabSlug: 'transport-tms-lab',
    estimatedMinutes: 15,
    xpReward: 90,
  },
  {
    slug: 'sc-demand-spike-shortage',
    code: 'CASE-SC-01',
    domain: 'Supply Chain',
    level: 'ADVANCED',
    titleVi: 'Nhu cầu tăng đột biến 60% & Nhà cung cấp kéo dài Lead Time',
    titleEn: 'Demand Surge & Supplier Lead-Time Disruption',
    contextVi: 'Một công ty điện tử gia dụng đối mặt với đơn đặt hàng tăng vọt +60% dịp cuối năm, trong khi nhà cung cấp bo mạch tại nước ngoài thông báo Lead Time tăng từ 14 ngày lên 28 ngày và tồn kho hiện tại chỉ đủ chạy 10 ngày.',
    learnerRoleVi: 'Supply Chain Planning Manager',
    objectives: [
      'Ngăn chặn dừng dây chuyền sản xuất (Line-down)',
      'Tối ưu chi phí bằng chiến lược Split Shipment (Air + Sea)',
      'Xây dựng giải pháp nguồn cung kép (Dual Sourcing) trung hạn',
    ],
    inputData: {
      dailyConsumption: '200 bo mạch/ngày',
      currentInventory: '2,000 bo mạch (đủ 10 ngày)',
      supplierNotice: 'Lead Time đường biển mới: 28 ngày | Hàng Air: 5 ngày (đắt hơn $4/bộ)',
      lineDownPenalty: '$25,000 / ngày dừng dây chuyền',
    },
    problemTriggerVi: 'Nếu chỉ chờ đường biển 28 ngày, dây chuyền sẽ ngừng 18 ngày liên tiếp (thiệt hại $450,000!).',
    decisionNodes: [
      {
        id: 'n1',
        questionVi: 'Chiến lược vận chuyển ngắn hạn tối ưu nhất?',
        options: [
          {
            id: 'a',
            labelVi: 'Áp dụng Split Shipment: đi gấp Air Freight cho phần đủ bù 18–20 ngày chạy máy (3,600–4,000 bộ, phụ phí ~$16,000) và phần còn lại đi Sea Freight.',
            consequenceVi: 'Tối ưu tài chính đỉnh cao! Bỏ ~$16,000 cước Air để cứu $450,000 thiệt hại dừng dây chuyền (ROI > 28 lần!).',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { costImpact: 100, accuracy: 100, customerService: 100, timeEfficiency: 95 },
          },
          {
            id: 'b',
            labelVi: 'Đi 100% Air Freight cho toàn bộ đơn hàng năm để an toàn tuyệt đối.',
            consequenceVi: 'Dây chuyền không dừng nhưng làm đội chi phí vận tải vượt biên lợi nhuận sản phẩm không cần thiết.',
            score: 55,
            isOptimal: false,
            criteriaImpacts: { costImpact: 35, accuracy: 60, customerService: 95, timeEfficiency: 100 },
          },
          {
            id: 'c',
            labelVi: 'Chờ toàn bộ lô hàng về bằng đường biển để tiết kiệm cước.',
            consequenceVi: 'Dừng dây chuyền 18 ngày, thiệt hại $450,000 và mất khách hàng lớn.',
            score: 10,
            isOptimal: false,
            criteriaImpacts: { costImpact: 5, accuracy: 20, customerService: 10, timeEfficiency: 10 },
          },
        ],
      },
      {
        id: 'n2',
        questionVi: 'Giải pháp cấu trúc trung hạn nào nên đưa vào họp S&OP?',
        options: [
          {
            id: 's1',
            labelVi: 'Xây dựng Dual Sourcing (nhà cung cấp dự phòng) và tính lại Safety Stock theo Lead Time biến động mới.',
            consequenceVi: 'Chuẩn ASCM CSCP/CPIM! Nâng cao khả năng phục hồi (Resilience) chuỗi cung ứng.',
            score: 100,
            isOptimal: true,
            criteriaImpacts: { accuracy: 100, compliance: 100, costImpact: 90, customerService: 95 },
          },
          {
            id: 's2',
            labelVi: 'Giữ nguyên 1 nhà cung cấp duy nhất và giảm Safety Stock xuống 0 để giảm chi phí kho.',
            consequenceVi: 'Làm chuỗi cung ứng cực kỳ mong manh trước mọi cú sốc nhỏ.',
            score: 15,
            isOptimal: false,
            criteriaImpacts: { accuracy: 15, compliance: 25, costImpact: 20, customerService: 15 },
          },
        ],
      },
    ],
    optimalSolutionVi: 'Kết hợp Split Shipment (Air ~3,800–4,000 bộ bù khoảng trống 18 ngày + Sea cho số lượng còn lại) để bảo vệ dây chuyền với chi phí thấp nhất; sau đó đưa vào họp S&OP việc đa dạng hóa nguồn cung (Dual Sourcing) và cập nhật công thức Safety Stock/ROP.',
    takeaways: [
      'Cước Air cao chỉ đáng ngại khi so đơn giá vận chuyển, nhưng rất rẻ khi so với chi phí Line-down!',
      'Đánh giá rủi ro bằng Total Cost of Ownership (TCO) và xây dựng chuỗi cung ứng kiên cường.',
    ],
    rubricWeights: [
      { criterionKey: 'costImpact', labelVi: 'Tối ưu Tổng Chi phí (TCO)', labelEn: 'TCO Optimization', weightPct: 30, descriptionVi: 'So sánh phụ phí Air vs thiệt hại Line-down.' },
      { criterionKey: 'accuracy', labelVi: 'Phân tích Số liệu Supply', labelEn: 'Quantitative Analysis', weightPct: 25, descriptionVi: 'Tính đúng khoảng trống 18 ngày.' },
      { criterionKey: 'customerService', labelVi: 'Bảo đảm Giao hàng', labelEn: 'Service Continuity', weightPct: 25, descriptionVi: 'Tránh dừng dây chuyền.' },
      { criterionKey: 'timeEfficiency', labelVi: 'Tầm nhìn S&OP / Resilience', labelEn: 'S&OP Resilience', weightPct: 20, descriptionVi: 'Dual sourcing & cập nhật SS.' },
    ],
    rubricKeywords: [
      { criterionKey: 'costImpact', keywords: ['split', 'tach', 'air', 'line-down', 'dual', 'safety stock', 's&op'], labelVi: 'Nêu chiến lược Split Shipment & Dual Sourcing / Safety Stock' },
    ],
    relatedLessonSlug: 'demand-planning-eoq-mrp',
    relatedLabSlug: 'scm-planning-lab',
    estimatedMinutes: 25,
    xpReward: 130,
  },
];

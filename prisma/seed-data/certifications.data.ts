export interface CertSeed {
  slug: string;
  code: string;
  titleVi: string;
  titleEn: string;
  issuer: string;
  officialUrl: string;
  eligibilityVi: string;
  examFormatVi: string;
  structureVerified: boolean;
  verificationNoteVi: string;
  durationMinutes: number | null;
  totalQuestions: number | null;
  passingCriteriaVi: string;
  modules: Array<{
    code: string;
    titleVi: string;
    titleEn: string;
    hoursHint: string;
    summaryVi: string;
    relatedLessonSlug?: string;
    relatedLabSlug?: string;
  }>;
  prepRoadmap: Array<{ step: number; phase: string; detail: string; duration: string }>;
  references: Array<{ title: string; org: string; version: string; url: string }>;
  relatedExamSlug: string;
  accentColor: string;
  orderIndex: number;
}

export const CERTIFICATIONS_DATA: CertSeed[] = [
  {
    slug: 'fiata-diploma',
    code: 'FDFF',
    titleVi: 'FIATA Diploma in Freight Forwarding (Văn bằng Giao nhận Vận tải Quốc tế)',
    titleEn: 'FIATA Diploma in Freight Forwarding',
    issuer: 'FIATA (Triển khai tại Việt Nam qua Hiệp hội VLA / Viện VLI)',
    officialUrl: 'https://fiata.org/what-we-do/vocational-training/',
    eligibilityVi: 'Được đào tạo và tổ chức thi thông qua các Hiệp hội thành viên được FIATA phê duyệt (tại Việt Nam là VLA/VLI). Yêu cầu hoàn thành đầy đủ học phần và đánh giá theo quy định đơn vị đào tạo.',
    examFormatVi: 'Gồm kiểm tra lý thuyết, bài tập tính toán cước/chứng từ và tình huống nghiệp vụ theo 15 modules khung tiêu chuẩn tối thiểu FIATA (cấu trúc đề chi tiết do hiệp hội thành viên được ủy quyền tổ chức).',
    structureVerified: true,
    verificationNoteVi: 'Khung 15 modules đối chiếu theo FIATA Minimum Standards. Đề thi thử trên LogiMaster là đề luyện tập do nền tảng tự biên soạn — LogiMaster KHÔNG cấp văn bằng FIATA chính thức.',
    durationMinutes: 180,
    totalQuestions: null,
    passingCriteriaVi: 'Theo quy định của trung tâm được FIATA ủy quyền (thông thường ≥50–60% từng học phần và hoàn thành đồ án/bài tập bắt buộc).',
    accentColor: 'teal',
    orderIndex: 1,
    relatedExamSlug: 'fiata-diploma-full-mock',
    modules: [
      { code: 'FDFF-M01', titleVi: 'Tổng quan Giao nhận Vận tải Quốc tế', titleEn: 'Introduction to Freight Forwarding', hoursHint: '20h', summaryVi: 'Vai trò pháp lý Forwarder, bộ chứng từ chuẩn FIATA (FBL, FCR, FCT, FWR), đạo đức nghề nghiệp và FIATA Model Rules.', relatedLessonSlug: 'incoterms-2020-mastery', relatedLabSlug: 'export-documentation-lab' },
      { code: 'FDFF-M02', titleVi: 'Vận tải Đường biển', titleEn: 'Sea / Maritime Transport', hoursHint: '30h', summaryVi: 'Tàu chợ (Liner) vs thuê tàu chuyến (Chartering), Bill of Lading, tính cước biển và phụ phí (BAF, CAF, THC, DEM/DET).', relatedLessonSlug: 'ocean-freight-fcl-lcl-bl', relatedLabSlug: 'ocean-shipping-ops-lab' },
      { code: 'FDFF-M03', titleVi: 'Container Hàng hải', titleEn: 'Maritime Containers', hoursHint: '20h', summaryVi: 'Chuẩn ISO 6346, biển CSC, kích thước 20\'GP/40\'GP/40\'HC/Reefer/OT/FR, bãi CY/CFS và sơ đồ xếp hàng.', relatedLessonSlug: 'maritime-containers-iso6346', relatedLabSlug: 'freight-quotation-lab' },
      { code: 'FDFF-M04', titleVi: 'Vận tải Đường bộ', titleEn: 'Road Transport', hoursHint: '15h', summaryVi: 'Phương tiện, giới hạn tải trọng, công ước CMR và vận tải đường bộ xuyên biên giới ASEAN/Trung Quốc.', relatedLessonSlug: 'road-rail-multimodal-transport', relatedLabSlug: 'transport-tms-lab' },
      { code: 'FDFF-M05', titleVi: 'Vận tải Đường sắt', titleEn: 'Rail Transport', hoursHint: '12h', summaryVi: 'Toa xe chuyên dụng, giấy gửi hàng đường sắt CIM/SMGS, hành lang Á–Âu và vận tải liên vận.', relatedLessonSlug: 'road-rail-multimodal-transport' },
      { code: 'FDFF-M06', titleVi: 'Vận tải Đường thủy Nội địa', titleEn: 'Inland Waterway Transport', hoursHint: '10h', summaryVi: 'Tổ chức sà lan feeder (tuyến ĐBSCL – Cái Mép/Cát Lái), chứng từ và tính cước thủy nội địa.', relatedLessonSlug: 'road-rail-multimodal-transport' },
      { code: 'FDFF-M07', titleVi: 'Vận tải Hàng không', titleEn: 'Air Transport', hoursHint: '28h', summaryVi: 'Tàu bay & ULD, cước TACT, quy tắc chia 6.000 & Breakpoint, MAWB/HAWB và chấp nhận hàng hóa.', relatedLessonSlug: 'air-cargo-awb-pricing', relatedLabSlug: 'air-freight-ops-lab' },
      { code: 'FDFF-M08', titleVi: 'Vận tải Đa phương thức', titleEn: 'Multimodal Transport', hoursHint: '18h', summaryVi: 'Trách nhiệm của MTO, quy tắc UNCTAD/ICC, vận đơn đa phương thức FBL và kết hợp Sea–Air/Rail–Sea.', relatedLessonSlug: 'road-rail-multimodal-transport', relatedLabSlug: 'enterprise-3pl-capstone-lab' },
      { code: 'FDFF-M09', titleVi: 'Thủ tục Hải quan', titleEn: 'Customs Procedures', hoursHint: '28h', summaryVi: 'Công ước Kyoto sửa đổi (WCO), HS Code 2022, Trị giá tính thuế WTO, C/O và hải quan điện tử VNACCS/VCIS.', relatedLessonSlug: 'vietnam-customs-clearance-tt39', relatedLabSlug: 'customs-clearance-lab' },
      { code: 'FDFF-M10', titleVi: 'Bảo hiểm Vận tải', titleEn: 'Transport Insurance', hoursHint: '15h', summaryVi: 'Điều khoản ICC (A), (B), (C), Tổn thất chung (General Average), bảo hiểm trách nhiệm Forwarder và quy trình khiếu nại.', relatedLessonSlug: 'cargo-insurance-icc-claims' },
      { code: 'FDFF-M11', titleVi: 'Hàng hóa Nguy hiểm (DG)', titleEn: 'Dangerous Goods', hoursHint: '16h', summaryVi: '9 nhóm hàng nguy hiểm LHQ, quy chuẩn IMDG Code, IATA DGR, ADR, bảng chỉ dẫn an toàn MSDS/SDS và DGD.', relatedLessonSlug: 'dangerous-goods-safety-security' },
      { code: 'FDFF-M12', titleVi: 'Logistics & Quản trị Chuỗi cung ứng', titleEn: 'Logistics and Supply Chain Management', hoursHint: '24h', summaryVi: 'Quản trị kho bãi, kiểm soát tồn kho, dịch vụ giá trị gia tăng (VAS), 3PL/4PL và tối ưu chi phí.', relatedLessonSlug: 'warehouse-wms-fifo-fefo', relatedLabSlug: 'warehouse-wms-lab' },
      { code: 'FDFF-M13', titleVi: 'An toàn & An ninh Chuỗi cung ứng', titleEn: 'Safety and Security', hoursHint: '14h', summaryVi: 'SOLAS VGM (Quy tắc VI/2), ISPS Code, chương trình doanh nghiệp ưu tiên AEO, C-TPAT và phòng chống gian lận.', relatedLessonSlug: 'dangerous-goods-safety-security' },
      { code: 'FDFF-M14', titleVi: 'CNTT & Vận hành Số trong Giao nhận', titleEn: 'Information Technology & Digital Operations', hoursHint: '16h', summaryVi: 'EDI, API, vận đơn điện tử eFBL, e-AWB, tích hợp hệ thống FMS/WMS/TMS và truy xuất hành trình.', relatedLessonSlug: 'digital-green-logistics-esg' },
      { code: 'FDFF-M15', titleVi: 'Phát triển Bền vững trong Ngành Vận tải', titleEn: 'Sustainability in the Freight Industry', hoursHint: '14h', summaryVi: 'Logistics xanh, chiến lược giảm phát thải IMO, đo lường carbon ISO 14083 và chuyển dịch phương thức ít phát thải.', relatedLessonSlug: 'digital-green-logistics-esg' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Nền tảng & Chứng từ (M01, M03, Incoterms)', detail: 'Đọc giáo trình Kỳ 1 và làm Lab Chứng từ xuất khẩu.', duration: '4 tuần' },
      { step: 2, phase: 'Vận tải Quốc tế (M02, M04–M08)', detail: 'Thực hành Lab Báo giá, Ocean Ops và Air Freight Ops.', duration: '6 tuần' },
      { step: 3, phase: 'Hải quan, Bảo hiểm, DG & An ninh (M09–M11, M13)', detail: 'Hoàn thành Lab Hải quan mô phỏng và Case Study sai lệch chứng từ.', duration: '5 tuần' },
      { step: 4, phase: 'SCM, Số hóa & Bền vững + Thi thử (M12, M14, M15)', detail: 'Làm Full Mock Exam 25 câu và đạt ≥75% liên tiếp.', duration: '3 tuần' },
    ],
    references: [
      { title: 'FIATA Minimum Standards – Diploma in Freight Forwarding', org: 'FIATA', version: 'Verified 2025 Framework', url: 'https://fiata.org/what-we-do/vocational-training/' },
      { title: 'Chương trình FIATA tại Việt Nam', org: 'VLI / VLA', version: 'Official Partner', url: 'https://vli.edu.vn' },
    ],
  },
  {
    slug: 'fiata-higher-diploma-scm',
    code: 'FHDSCM',
    titleVi: 'FIATA Higher Diploma in Supply Chain Management',
    titleEn: 'FIATA Higher Diploma in Supply Chain Management',
    issuer: 'FIATA (Triển khai qua Hiệp hội thành viên được ủy quyền)',
    officialUrl: 'https://fiata.org/what-we-do/vocational-training/',
    eligibilityVi: 'Thường dành cho người đã tốt nghiệp FIATA Diploma in Freight Forwarding hoặc có kinh nghiệm quản lý vận hành logistics tương đương.',
    examFormatVi: 'Gồm 7 học phần lý thuyết/chiến lược nâng cao + 1 Đồ án/Nghiên cứu tốt nghiệp cuối khóa (Capstone Research Project).',
    structureVerified: true,
    verificationNoteVi: 'Cấu trúc 8 modules bám sát khung chuẩn FIATA Higher Diploma. Một số tên gọi phân mục có thể linh hoạt nhỏ theo đơn vị đào tạo được ủy quyền.',
    durationMinutes: 180,
    totalQuestions: null,
    passingCriteriaVi: 'Hoàn thành đạt yêu cầu tất cả 7 module chuyên sâu và bảo vệ đạt Đồ án cuối khóa (FHD-M08).',
    accentColor: 'navy',
    orderIndex: 2,
    relatedExamSlug: 'integrated-case-examination',
    modules: [
      { code: 'FHD-M01', titleVi: 'Nhập môn Quản trị Chuỗi cung ứng', titleEn: 'Introduction to Supply Chain Management', hoursHint: '24h', summaryVi: 'Chuỗi giá trị vs chuỗi cung ứng, tích hợp chiến lược, các động lực SCM (Inventory, Transport, Facilities, Info).', relatedLessonSlug: 'demand-planning-eoq-mrp' },
      { code: 'FHD-M02', titleVi: 'Quản trị Marketing Toàn cầu', titleEn: 'Global Marketing Management', hoursHint: '20h', summaryVi: 'Chiến lược thâm nhập thị trường quốc tế, định vị dịch vụ logistics và nghiên cứu khách hàng B2B.' },
      { code: 'FHD-M03', titleVi: 'Quản trị Sản xuất & Vận hành (POM)', titleEn: 'Production and Operations Management', hoursHint: '26h', summaryVi: 'Dự báo nhu cầu, S&OP, thiết kế quy trình, bố trí mặt bằng và kiểm soát chất lượng/tồn kho.', relatedLessonSlug: 'demand-planning-eoq-mrp', relatedLabSlug: 'scm-planning-lab' },
      { code: 'FHD-M04', titleVi: 'Quản trị Thu mua Toàn cầu', titleEn: 'Global Purchasing Management', hoursHint: '24h', summaryVi: 'Chiến lược sourcing, đánh giá nhà cung cấp, RFI/RFQ/RFP, TCO và quản trị quan hệ nhà cung cấp (SRM).', relatedLessonSlug: 'procurement-sourcing-tco' },
      { code: 'FHD-M05', titleVi: 'Quản trị Vận tải Quốc tế', titleEn: 'International Transport Management', hoursHint: '24h', summaryVi: 'Thiết kế mạng lưới vận tải toàn cầu, lựa chọn hãng vận chuyển, tối ưu đa phương thức.', relatedLessonSlug: 'ocean-freight-fcl-lcl-bl' },
      { code: 'FHD-M06', titleVi: 'Quản trị Tài chính', titleEn: 'Financial Management', hoursHint: '22h', summaryVi: 'Phân tích báo cáo tài chính, kiểm soát chi phí logistics, dòng tiền, vốn lưu động (Cash-to-Cash Cycle).' },
      { code: 'FHD-M07', titleVi: 'Quản trị Hợp đồng', titleEn: 'Contract Management', hoursHint: '20h', summaryVi: 'Khung pháp lý, soạn thảo SLA, KPI phạt vi phạm, đàm phán và xử lý tranh chấp hợp đồng logistics/3PL.', relatedLessonSlug: 'international-sales-contract-lc' },
      { code: 'FHD-M08', titleVi: 'Đồ án / Nghiên cứu Cuối khóa', titleEn: 'Final Project / Research Assignment', hoursHint: '40h', summaryVi: 'Dự án thực tiễn tích hợp toàn diện chuỗi cung ứng từ nguồn cung, sản xuất, vận tải đến phân phối.', relatedLabSlug: 'enterprise-3pl-capstone-lab' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Chiến lược & Tài chính (M01, M02, M06)', detail: 'Phân tích mô hình SCM tổng thể và các chỉ số tài chính.', duration: '4 tuần' },
      { step: 2, phase: 'Sản xuất & Thu mua (M03, M04)', detail: 'Hoàn thành Lab Hoạch định EOQ/MRP và bài tập TCO.', duration: '5 tuần' },
      { step: 3, phase: 'Vận tải & Hợp đồng (M05, M07)', detail: 'Xử lý Case Study nâng cao về đứt gãy chuỗi cung ứng.', duration: '4 tuần' },
      { step: 4, phase: 'Capstone Project (M08)', detail: 'Thực hiện Lab tổng hợp Doanh nghiệp 3PL.', duration: '4 tuần' },
    ],
    references: [
      { title: 'FIATA Higher Diploma in Supply Chain Management Overview', org: 'FIATA', version: 'Official Standard', url: 'https://fiata.org/what-we-do/vocational-training/' },
    ],
  },
  {
    slug: 'iata-cargo',
    code: 'IATA-CI',
    titleVi: 'IATA Cargo Introductory Course',
    titleEn: 'IATA Cargo Introductory Certification',
    issuer: 'IATA Training (International Air Transport Association)',
    officialUrl: 'https://www.iata.org/en/training/courses/cargo-introductory/tccg04/',
    eligibilityVi: 'Không yêu cầu kinh nghiệm trước đó; phù hợp người mới bắt đầu ngành hàng không, Cargo Agent, Forwarder Air.',
    examFormatVi: '100 câu hỏi trắc nghiệm (MCQ), thi giám sát trong 180 phút (3 giờ).',
    structureVerified: true,
    verificationNoteVi: 'Thông số tham chiếu 100 câu / 180 phút / đạt 60% (xuất sắc 90%). Câu hỏi luyện tập trên LogiMaster do nền tảng biên soạn độc lập.',
    durationMinutes: 180,
    totalQuestions: 100,
    passingCriteriaVi: 'Đạt tối thiểu 60% (90% trở lên đạt mức Distinction).',
    accentColor: 'navy',
    orderIndex: 3,
    relatedExamSlug: 'fiata-diploma-full-mock',
    modules: [
      { code: 'IATA-01', titleVi: 'Tổng quan Vận tải Hàng không & Đại lý Cargo', titleEn: 'Air Cargo Industry & Agency', hoursHint: '10h', summaryVi: 'Vai trò IATA, ICAO, đại lý hàng hóa và quy trình chấp nhận lô hàng.', relatedLessonSlug: 'air-cargo-awb-pricing' },
      { code: 'IATA-02', titleVi: 'Địa lý Hàng không & Múi giờ', titleEn: 'World Geography & Time Calculations', hoursHint: '8h', summaryVi: '3 khu vực TC1/TC2/TC3, mã sân bay 3 ký tự (SGN, HAN, FRA, LAX) và tính thời gian bay.' },
      { code: 'IATA-03', titleVi: 'Khai thác Tàu bay & ULD', titleEn: 'Aircraft & ULD Handling', hoursHint: '10h', summaryVi: 'Phân loại Freighter vs Belly Cargo, mâm/thùng ULD (PMC, AKE) và giới hạn sàn tàu bay.' },
      { code: 'IATA-04', titleVi: 'Biểu cước TACT & Tính cước Hàng không', titleEn: 'Air Cargo Rates & Charges (TACT)', hoursHint: '14h', summaryVi: 'Quy tắc Chargeable Weight chia 6.000, mức tối thiểu (M), Normal (N), Quantity (Q) và Breakpoint.', relatedLabSlug: 'air-freight-ops-lab' },
      { code: 'IATA-05', titleVi: 'Lập Vận đơn Hàng không (AWB) & DGR cơ bản', titleEn: 'Air Waybill Completion & Basic DGR', hoursHint: '12h', summaryVi: 'Cách điền MAWB/HAWB, e-AWB và nhận diện hàng hóa nguy hiểm, hàng đặc biệt (PER, AVI, VAL).' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Cơ chế Air Cargo & ULD', detail: 'Học bài Air Cargo & nắm mã sân bay quốc tế.', duration: '2 tuần' },
      { step: 2, phase: 'Luyện tính cước TACT & Breakpoint', detail: 'Thành thạo công cụ Chargeable Weight và Air Lab.', duration: '2 tuần' },
      { step: 3, phase: 'Thi thử trắc nghiệm', detail: 'Luyện ngân hàng câu hỏi Air Freight trên Exam Center.', duration: '1 tuần' },
    ],
    references: [
      { title: 'IATA Cargo Introductory Course', org: 'IATA', version: 'Official Reference', url: 'https://www.iata.org/en/training/courses/cargo-introductory/tccg04/' },
    ],
  },
  {
    slug: 'ascm-cscp',
    code: 'CSCP',
    titleVi: 'ASCM CSCP – Certified Supply Chain Professional',
    titleEn: 'ASCM Certified Supply Chain Professional',
    issuer: 'ASCM (Association for Supply Chain Management / APICS)',
    officialUrl: 'https://www.ascm.org/learning-development/certifications-credentials/cscp/',
    eligibilityVi: 'ASCM đã gỡ bỏ yêu cầu bằng cấp/kinh nghiệm bắt buộc để đăng ký dự thi.',
    examFormatVi: '150 câu trắc nghiệm CBT (130 câu tính điểm + 20 câu thử nghiệm), thời gian 210 phút (3.5 giờ) qua Pearson VUE / OnVUE.',
    structureVerified: true,
    verificationNoteVi: 'Cấu trúc 8 modules & thang điểm 200–350 (đạt từ 300) đã xác minh từ tài liệu ASCM công khai.',
    durationMinutes: 210,
    totalQuestions: 150,
    passingCriteriaVi: 'Đạt từ 300 / 350 điểm quy đổi (Scaled Score 200–350).',
    accentColor: 'teal',
    orderIndex: 4,
    relatedExamSlug: 'integrated-case-examination',
    modules: [
      { code: 'CSCP-M1', titleVi: 'Chuỗi cung ứng, Quản trị nhu cầu & Dự báo', titleEn: 'Supply Chains, Demand Management, and Forecasting', hoursHint: '15h', summaryVi: 'Thiết kế chuỗi cung ứng và mô hình dự báo nhu cầu.', relatedLessonSlug: 'demand-planning-eoq-mrp' },
      { code: 'CSCP-M2', titleVi: 'Mạng lưới Chuỗi cung ứng Toàn cầu', titleEn: 'Global Supply Chain Networks', hoursHint: '15h', summaryVi: 'Thiết kế mạng lưới, vị trí kho, công nghệ và đo lường.' },
      { code: 'CSCP-M3', titleVi: 'Tìm nguồn cung Sản phẩm & Dịch vụ', titleEn: 'Sourcing Products and Services', hoursHint: '14h', summaryVi: 'Strategic sourcing, đàm phán và quản trị chi phí.', relatedLessonSlug: 'procurement-sourcing-tco' },
      { code: 'CSCP-M4', titleVi: 'Vận hành Nội bộ & Tồn kho', titleEn: 'Internal Operations and Inventory', hoursHint: '16h', summaryVi: 'S&OP, MRP, Lean, Six Sigma và tối ưu tồn kho.', relatedLabSlug: 'scm-planning-lab' },
      { code: 'CSCP-M5', titleVi: 'Logistics Chiều xuôi & Chiều ngược', titleEn: 'Forward and Reverse Logistics', hoursHint: '14h', summaryVi: 'Kho bãi, phân phối, vận tải và hoàn trả (reverse logistics).', relatedLessonSlug: 'transport-tms-multimodal-otif' },
      { code: 'CSCP-M6', titleVi: 'Quan hệ trong Chuỗi cung ứng', titleEn: 'Supply Chain Relationships', hoursHint: '12h', summaryVi: 'CRM, SRM, cộng tác CPFR và chia sẻ thông tin.' },
      { code: 'CSCP-M7', titleVi: 'Rủi ro Chuỗi cung ứng', titleEn: 'Supply Chain Risk', hoursHint: '12h', summaryVi: 'Nhận diện, đánh giá, giảm thiểu và lập kế hoạch phục hồi.' },
      { code: 'CSCP-M8', titleVi: 'Tối ưu, Bền vững & Công nghệ', titleEn: 'Optimization, Sustainability, and Technology', hoursHint: '12h', summaryVi: 'ESG, kinh tế tuần hoàn, AI/IoT trong chuỗi cung ứng.', relatedLessonSlug: 'digital-green-logistics-esg' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Nắm 8 modules nền tảng', detail: 'Hoàn thành giáo trình Kỳ 3 và Lab SCM.', duration: '6 tuần' },
      { step: 2, phase: 'Phân tích Case Study rủi ro & tối ưu', detail: 'Giải Case Study Intermediate & Advanced.', duration: '4 tuần' },
      { step: 3, phase: 'Thi thử áp lực thời gian', detail: 'Luyện tập đề tích hợp trên Exam Center.', duration: '2 tuần' },
    ],
    references: [
      { title: 'ASCM CSCP Exam Content Manual', org: 'ASCM', version: 'Official 8-Module Structure', url: 'https://www.ascm.org/learning-development/certifications-credentials/cscp/' },
    ],
  },
  {
    slug: 'ascm-cpim',
    code: 'CPIM',
    titleVi: 'ASCM CPIM – Planning and Inventory Management',
    titleEn: 'ASCM Certified in Planning and Inventory Management',
    issuer: 'ASCM (APICS)',
    officialUrl: 'https://www.ascm.org/learning-development/certifications-credentials/cpim/',
    eligibilityVi: 'Không yêu cầu điều kiện đầu vào bắt buộc.',
    examFormatVi: '1 bài thi tổng hợp duy nhất: 150 câu MCQ (130 tính điểm + 20 thử nghiệm), 210 phút, Pearson VUE.',
    structureVerified: true,
    verificationNoteVi: 'Cấu trúc 9 modules & thang điểm 200–350 (đạt 300) đã xác minh theo cập nhật ASCM.',
    durationMinutes: 210,
    totalQuestions: 150,
    passingCriteriaVi: 'Đạt từ 300 / 350 điểm quy đổi.',
    accentColor: 'navy',
    orderIndex: 5,
    relatedExamSlug: 'warehouse-scm-cltd-exam',
    modules: [
      { code: 'CPIM-01', titleVi: 'Chuỗi cung ứng & Chiến lược', titleEn: 'Supply Chains and Strategy', hoursHint: '10h', summaryVi: 'Liên kết chiến lược kinh doanh với hoạch định vận hành.' },
      { code: 'CPIM-02', titleVi: 'Hoạch định Bán hàng & Vận hành (S&OP)', titleEn: 'Sales and Operations Planning', hoursHint: '12h', summaryVi: 'Cân bằng cung cầu cấp độ nhóm sản phẩm hàng tháng.' },
      { code: 'CPIM-03', titleVi: 'Quản trị Nhu cầu (Demand)', titleEn: 'Demand', hoursHint: '12h', summaryVi: 'Dự báo, sai số dự báo (MAPE, MAD) và quản lý đơn hàng.' },
      { code: 'CPIM-04', titleVi: 'Nguồn cung Nội bộ (Internal Supply)', titleEn: 'Internal Supply', hoursHint: '14h', summaryVi: 'MPS, MRP, hoạch định năng lực (CRP/RCCP).', relatedLabSlug: 'scm-planning-lab' },
      { code: 'CPIM-05', titleVi: 'Nguồn cung Bên ngoài', titleEn: 'External Supply and Key Support Functions', hoursHint: '12h', summaryVi: 'Mua hàng, đánh giá nhà cung cấp và kiểm soát đầu vào.' },
      { code: 'CPIM-06', titleVi: 'Quản trị Tồn kho (Inventory)', titleEn: 'Inventory', hoursHint: '16h', summaryVi: 'EOQ, Safety Stock, ROP, ABC, Cycle Counting.', relatedLessonSlug: 'demand-planning-eoq-mrp' },
      { code: 'CPIM-07', titleVi: 'Lập lịch Chi tiết', titleEn: 'Detailed Schedules', hoursHint: '12h', summaryVi: 'Điều độ phân xưởng, quản lý ràng buộc (TOC).' },
      { code: 'CPIM-08', titleVi: 'Phân phối (Distribution)', titleEn: 'Distribution', hoursHint: '10h', summaryVi: 'Hoạch định DRP và tồn kho đa cấp.' },
      { code: 'CPIM-09', titleVi: 'Chất lượng & Cải tiến Liên tục', titleEn: 'Quality, Business Investments, and Continuous Improvement', hoursHint: '10h', summaryVi: 'Kaizen, 5S, TQM, Lean và đầu tư vận hành.' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'S&OP, Demand & Inventory', detail: 'Thành thạo EOQ, SS, ROP qua công cụ tính toán.', duration: '4 tuần' },
      { step: 2, phase: 'MPS/MRP & Distribution', detail: 'Thực hành Lab SCM Planning.', duration: '4 tuần' },
    ],
    references: [
      { title: 'ASCM CPIM Overview', org: 'ASCM', version: 'Official 9-Module Structure', url: 'https://www.ascm.org/learning-development/certifications-credentials/cpim/' },
    ],
  },
  {
    slug: 'ascm-cltd',
    code: 'CLTD',
    titleVi: 'ASCM CLTD – Logistics, Transportation and Distribution',
    titleEn: 'ASCM Certified in Logistics, Transportation and Distribution',
    issuer: 'ASCM (APICS)',
    officialUrl: 'https://www.ascm.org/learning-development/certifications-credentials/cltd/',
    eligibilityVi: 'Không yêu cầu điều kiện đầu vào bắt buộc.',
    examFormatVi: '150 câu MCQ (130 tính điểm + 20 thử nghiệm), 210 phút, thang điểm 200–350 qua Pearson VUE.',
    structureVerified: true,
    verificationNoteVi: 'Cấu trúc 9 modules theo cập nhật chính thức từ ASCM CLTD.',
    durationMinutes: 210,
    totalQuestions: 150,
    passingCriteriaVi: 'Đạt từ 300 / 350 điểm quy đổi.',
    accentColor: 'signal',
    orderIndex: 6,
    relatedExamSlug: 'warehouse-scm-cltd-exam',
    modules: [
      { code: 'CLTD-01', titleVi: 'Nền tảng & Chiến lược Logistics', titleEn: 'Logistics Fundamentals and Strategy', hoursHint: '10h', summaryVi: 'Chiến lược dịch vụ khách hàng và tổng chi phí logistics.' },
      { code: 'CLTD-02', titleVi: 'Từ Nhu cầu đến Năng lực', titleEn: 'From Demand to Capacity', hoursHint: '10h', summaryVi: 'Kết nối dự báo nhu cầu với năng lực kho bãi và đội xe.' },
      { code: 'CLTD-03', titleVi: 'Phục vụ Khách hàng & Đơn hàng', titleEn: 'Serving Customers: Relationships and Orders', hoursHint: '10h', summaryVi: 'Xử lý đơn hàng, đo lường OTIF và Perfect Order Rate.' },
      { code: 'CLTD-04', titleVi: 'Kho vận & Hoàn tất Đơn hàng', titleEn: 'Warehousing and Order Fulfillment', hoursHint: '16h', summaryVi: 'Bố trí kho, Picking, Packing, Cross-docking và WMS.', relatedLabSlug: 'warehouse-wms-lab' },
      { code: 'CLTD-05', titleVi: 'Chính sách & Kiểm soát Tồn kho', titleEn: 'Inventory: Policies and Control', hoursHint: '12h', summaryVi: 'FIFO/FEFO/LIFO, phân loại ABC và kiểm kê định kỳ.' },
      { code: 'CLTD-06', titleVi: 'Vận hành & Phương thức Vận tải', titleEn: 'Moving Goods: Modes and Transport Operations', hoursHint: '16h', summaryVi: 'Đường bộ, sắt, biển, hàng không, đa phương thức và TMS.', relatedLabSlug: 'transport-tms-lab' },
      { code: 'CLTD-07', titleVi: 'Logistics Xuyên biên giới', titleEn: 'Logistics Across Borders', hoursHint: '14h', summaryVi: 'Incoterms, chứng từ XNK, hải quan và rủi ro quốc tế.' },
      { code: 'CLTD-08', titleVi: 'Logistics Bền vững & Kiên cường', titleEn: 'Responsible and Resilient Logistics', hoursHint: '10h', summaryVi: 'Quản trị rủi ro, hàng nguy hiểm và phát triển bền vững.' },
      { code: 'CLTD-09', titleVi: 'Đo lường Hiệu suất & Mạng lưới', titleEn: 'Steering the Logistics System', hoursHint: '10h', summaryVi: 'KPI tài chính, thiết kế mạng lưới phân phối và quản trị thay đổi.' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Kho bãi & Tồn kho', detail: 'Thực hành Lab WMS và công thức tồn kho.', duration: '3 tuần' },
      { step: 2, phase: 'Vận tải & Xuyên biên giới', detail: 'Hoàn thành Lab TMS & Hải quan.', duration: '4 tuần' },
      { step: 3, phase: 'Luyện đề CLTD', detail: 'Hoàn thành đề Warehouse/SCM/CLTD Module Test.', duration: '2 tuần' },
    ],
    references: [
      { title: 'ASCM CLTD Certification', org: 'ASCM', version: 'Official 9-Module Structure', url: 'https://www.ascm.org/learning-development/certifications-credentials/cltd/' },
    ],
  },
  {
    slug: 'cilt-diploma',
    code: 'CILT-DIP',
    titleVi: 'CILT International Diploma in Logistics and Transport',
    titleEn: 'CILT International Diploma',
    issuer: 'CILT (Chartered Institute of Logistics and Transport)',
    officialUrl: 'https://www.ciltinternational.org/',
    eligibilityVi: 'Khuyến nghị đã có CILT Certificate hoặc kinh nghiệm làm việc trong lĩnh vực quản lý logistics/vận tải.',
    examFormatVi: 'Thường gồm 4 học phần (1 bắt buộc + các môn tự chọn/chuyên sâu); bài thi tự luận & tình huống 3 giờ/học phần tại trung tâm được ủy quyền.',
    structureVerified: true,
    verificationNoteVi: 'Cấu trúc 4 units & bài thi tự luận phân tích tình huống đối chiếu từ nguồn CILT công khai. Đề trên LogiMaster tập trung luyện kỹ năng phân tích tình huống.',
    durationMinutes: 180,
    totalQuestions: null,
    passingCriteriaVi: 'Đạt tối thiểu 50% mỗi học phần theo quy định CILT.',
    accentColor: 'navy',
    orderIndex: 7,
    relatedExamSlug: 'integrated-case-examination',
    modules: [
      { code: 'CILT-CORE', titleVi: 'Học phần Bắt buộc: Quản trị Vận hành', titleEn: 'Management in Logistics and Transport (Mandatory)', hoursHint: '30h', summaryVi: 'Tổ chức, lập kế hoạch nguồn lực, lãnh đạo và kiểm soát tài chính vận hành.' },
      { code: 'CILT-OPT1', titleVi: 'Quản trị Chuỗi cung ứng', titleEn: 'Supply Chain Management', hoursHint: '25h', summaryVi: 'Chiến lược tích hợp, đo lường hiệu suất và hợp tác đối tác.' },
      { code: 'CILT-OPT2', titleVi: 'Vận hành Kho bãi & Tồn kho', titleEn: 'Warehousing & Inventory', hoursHint: '25h', summaryVi: 'Thiết kế kho, an toàn lao động, tối ưu diện tích và công nghệ WMS.' },
      { code: 'CILT-OPT3', titleVi: 'Vận hành Vận tải Hàng hóa', titleEn: 'Freight Transport Operations', hoursHint: '25h', summaryVi: 'Điều phối đội xe, quy định an toàn, định tuyến và vận tải xanh.' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Luyện tư duy phân tích tình huống', detail: 'Giải toàn bộ Case Study trên LogiMaster kèm viết tự luận.', duration: '4 tuần' },
    ],
    references: [
      { title: 'CILT International Qualifications', org: 'CILT', version: 'Official Reference', url: 'https://www.ciltinternational.org/' },
    ],
  },
  {
    slug: 'icc-incoterms-2020',
    code: 'ICC-INC',
    titleVi: 'ICC Incoterms® 2020 Certificate (INCO)',
    titleEn: 'ICC Incoterms® 2020 Certificate',
    issuer: 'ICC Academy (International Chamber of Commerce)',
    officialUrl: 'https://icc.academy/incoterms-2020-certificate/',
    eligibilityVi: 'Mở cho mọi đối tượng xuất nhập khẩu, mua hàng, giao nhận, ngân hàng tài trợ thương mại.',
    examFormatVi: 'Thi trực tuyến 100%, thời gian 60 phút với câu hỏi trắc nghiệm và tình huống phân định chi phí/rủi ro.',
    structureVerified: true,
    verificationNoteVi: 'Dựa trên ấn phẩm chính thức ICC Publication No. 723E (11 điều kiện). Bài thi trên LogiMaster là đề luyện tập độc lập.',
    durationMinutes: 60,
    totalQuestions: 30,
    passingCriteriaVi: 'Khoảng 70–75% theo quy định từng kỳ của ICC Academy.',
    accentColor: 'signal',
    orderIndex: 8,
    relatedExamSlug: 'incoterms-2020-mastery-test',
    modules: [
      { code: 'INC-ALL7', titleVi: '7 Điều kiện Áp dụng Mọi Phương thức', titleEn: 'Rules for Any Mode(s) of Transport', hoursHint: '8h', summaryVi: 'EXW, FCA (ghi chú B/L on-board 2020), CPT, CIP (ICC A), DAP, DPU (thay thế DAT), DDP.', relatedLessonSlug: 'incoterms-2020-mastery' },
      { code: 'INC-SEA4', titleVi: '4 Điều kiện Đường biển & Thủy nội địa', titleEn: 'Rules for Sea & Inland Waterway Transport', hoursHint: '6h', summaryVi: 'FAS, FOB, CFR, CIF (ICC C mặc định) — lưu ý rủi ro khi giao hàng đóng container.', relatedLessonSlug: 'incoterms-2020-mastery' },
      { code: 'INC-CASE', titleVi: 'Ứng dụng Incoterms® trong Hợp đồng & L/C', titleEn: 'Incoterms® in Contracts, Insurance & L/C', hoursHint: '6h', summaryVi: 'Cách ghi chuẩn địa điểm giao hàng, tránh xung đột với chứng từ vận tải và bảo hiểm.', relatedLessonSlug: 'international-sales-contract-lc' },
    ],
    prepRoadmap: [
      { step: 1, phase: 'Nắm vững 11 điều kiện qua sơ đồ', detail: 'Đọc bài Incoterms® 2020 và xem ma trận chi phí/rủi ro.', duration: '1 tuần' },
      { step: 2, phase: 'Thi thử Incoterms Mastery', detail: 'Đạt ≥85% đề kiểm tra chuyên đề Incoterms® 2020.', duration: '1 tuần' },
    ],
    references: [
      { title: 'Incoterms® 2020 Rules (ICC Publication No. 723E)', org: 'International Chamber of Commerce (ICC)', version: '2020 Edition', url: 'https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/' },
    ],
  },
];

export interface LessonSeed {
  slug: string;
  titleVi: string;
  titleEn: string;
  blueprintCode: string;
  estimatedMinutes: number;
  objectives: string[];
  foundationVi: string;
  internationalStdVi: string;
  vietnamPracticeVi: string;
  vietnamUpdatedDate: string;
  extendedInsightVi: string;
  examples: Array<{ title: string; detail: string; metric: string }>;
  workflowSteps: Array<{ step: number; title: string; detail: string }>;
  terminology: Array<{ en: string; vi: string; desc: string }>;
  diagramConfig: { type: string; title: string; caption: string };
  mindmap: { root: string; branches: Array<{ label: string; children: string[] }> };
  exercises: Array<{ prompt: string; answerHint: string; solution: string }>;
  inlineQuiz: Array<{ question: string; options: string[]; correctIdx: number; explanation: string }>;
  references: Array<{ title: string; org: string; version: string; url: string }>;
  relatedLabSlug?: string;
  relatedCaseSlug?: string;
  xpReward: number;
}

export interface CourseSeed {
  slug: string;
  termNumber: 1 | 2 | 3;
  termTitleVi: string;
  termTitleEn: string;
  domain: string;
  titleVi: string;
  titleEn: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  summaryVi: string;
  summaryEn: string;
  estimatedHours: number;
  certTags: string[];
  accentColor: string;
  orderIndex: number;
  chapters: Array<{
    code: string;
    titleVi: string;
    titleEn: string;
    descriptionVi: string;
    lessons: LessonSeed[];
  }>;
}

export const COURSES_DATA: CourseSeed[] = [
  // ============ TERM 1: NỀN TẢNG THƯƠNG MẠI & GIAO NHẬN QUỐC TẾ ============
  {
    slug: 'incoterms-2020-international-trade',
    termNumber: 1,
    termTitleVi: 'Kỳ 1 · Nền tảng Thương mại & Giao nhận Quốc tế',
    termTitleEn: 'Term 1 · Trade & Forwarding Foundations',
    domain: 'Incoterms',
    titleVi: 'Incoterms® 2020 & Giao nhận Vận tải Quốc tế',
    titleEn: 'Incoterms® 2020 & Freight Forwarding Basics',
    level: 'BEGINNER',
    summaryVi: 'Hệ thống hóa 11 điều kiện thương mại quốc tế ICC Pub. 723E, điểm chuyển rủi ro – chi phí, và vai trò pháp lý của Freight Forwarder theo chuẩn FIATA.',
    summaryEn: 'Master all 11 ICC Incoterms® 2020 rules, cost/risk transfer points, and the legal role of a Freight Forwarder.',
    estimatedHours: 6,
    certTags: ['FIATA FDFF-M01', 'ICC-INC2020'],
    accentColor: 'teal',
    orderIndex: 1,
    chapters: [
      {
        code: 'CH-01',
        titleVi: 'Chương 1: Quy tắc Incoterms® 2020',
        titleEn: 'Chapter 1: Incoterms® 2020 Rules',
        descriptionVi: 'Phân loại 2 nhóm phương thức, thay đổi cốt lõi 2010 → 2020 và bẫy container.',
        lessons: [
          {
            slug: 'incoterms-2020-mastery',
            titleVi: 'Làm chủ 11 điều kiện Incoterms® 2020 (ICC Publication No. 723E)',
            titleEn: 'Mastering All 11 Incoterms® 2020 Rules',
            blueprintCode: 'ICC-INC2020 · FDFF-M01',
            estimatedMinutes: 25,
            objectives: [
              'Phân biệt chính xác 7 điều kiện dùng cho mọi phương thức vận tải và 4 điều kiện chỉ dùng cho đường biển/thủy nội địa.',
              'Xác định đúng điểm chuyển giao RỦI RO (Risk) và điểm phân chia CHI PHÍ (Cost) cho từng điều kiện.',
              'Hiểu lý do ICC khuyến nghị dùng FCA thay vì FOB khi giao hàng đóng container.',
            ],
            foundationVi:
              'Incoterms® (International Commercial Terms) là bộ quy tắc thương mại quốc tế do Phòng Thương mại Quốc tế (ICC) ban hành nhằm chuẩn hóa trách nhiệm giao hàng, phân chia chi phí vận tải/hải quan và thời điểm chuyển rủi ro mất mát hàng hóa giữa Người bán và Người mua. Lưu ý cốt lõi: Incoterms® KHÔNG quy định quyền sở hữu hàng hóa, KHÔNG quy định giá hay phương thức thanh toán — những nội dung này phải ghi riêng trong Hợp đồng ngoại thương (Sales Contract).',
            internationalStdVi:
              'Theo ICC Publication No. 723E (hiệu lực từ 01/01/2020), Incoterms® 2020 gồm 11 điều kiện chia 2 nhóm: (1) Mọi phương thức vận tải: EXW, FCA, CPT, CIP, DAP, DPU, DDP; (2) Chỉ đường biển & thủy nội địa: FAS, FOB, CFR, CIF. Ba điểm mới lớn so với 2010: (a) Đổi DAT thành DPU (giao hàng đã dỡ xuống tại bất kỳ nơi nào); (b) Nâng mức bảo hiểm tối thiểu bắt buộc của CIP lên ICC (A) (All Risks), trong khi CIF giữ nguyên ICC (C); (c) Bổ sung tùy chọn ghi chú "on-board" trên B/L cho điều kiện FCA khi thanh toán L/C.',
            vietnamPracticeVi:
              'Thực tế tại Việt Nam, khoảng 70%+ doanh nghiệp SME vẫn quen xuất khẩu FOB và nhập khẩu CIF dù hàng đóng container giao tại bãi CY trước khi xếp tàu 2–5 ngày. Điều này tạo khoảng trống rủi ro: nếu container hư hỏng tại bãi CY Cát Lái trước khi qua lan can/xếp lên tàu, người bán vẫn chịu rủi ro nhưng đã không còn trực tiếp kiểm soát container. Khi áp dụng vào hợp đồng ngoại thương tại Việt Nam, nên đối chiếu Luật Thương mại 2005 và Luật Quản lý ngoại thương 2017.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Trong nghiệp vụ khai báo hải quan tại Việt Nam, Incoterms® quyết định khoản điều chỉnh cộng/trừ khi xác định Trị giá tính thuế hải quan (CIF tại cửa khẩu nhập đầu tiên). Ví dụ: nhập EXW hoặc FOB bắt buộc cộng cước vận tải quốc tế và bảo hiểm (nếu có) để quy về CIF.',
            examples: [
              { title: 'Xuất khẩu Cà phê CIF Hamburg', detail: 'Người bán thuê tàu và mua bảo hiểm ICC (C) tới cảng Hamburg, nhưng rủi ro chuyển sang người mua NGAY KHI hàng xếp lên tàu tại Cát Lái.', metric: 'Cost ≠ Risk' },
              { title: 'Nhập khẩu Linh kiện CIP Tân Sơn Nhất', detail: 'Hàng máy móc giá trị cao đi máy bay: người bán phải mua bảo hiểm mức tối đa ICC (A) thay vì ICC (C).', metric: 'ICC (A) 110%' },
            ],
            workflowSteps: [
              { step: 1, title: 'Xác định phương thức vận tải', detail: 'Container/Air/Đa phương thức → ưu tiên nhóm 7 điều kiện mọi phương thức (FCA, CPT, CIP...).' },
              { step: 2, title: 'Chọn điểm giao hàng rõ ràng', detail: 'Luôn ghi đầy đủ: [Điều kiện] + [Địa điểm cụ thể] + [Incoterms® 2020].' },
              { step: 3, title: 'Kiểm tra khả năng thông quan', detail: 'Tránh bán DDP hoặc mua EXW nếu một bên không có tư cách pháp nhân làm hải quan ở nước đối tác.' },
              { step: 4, title: 'Đồng bộ với Hợp đồng & L/C', detail: 'Đảm bảo chứng từ B/L, AWB, Bảo hiểm khớp đúng nghĩa vụ điều kiện đã chọn.' },
            ],
            terminology: [
              { en: 'FCA (Free Carrier)', vi: 'Giao cho người chuyên chở', desc: 'Người bán thông quan xuất khẩu và giao hàng cho carrier tại địa điểm chỉ định. An toàn nhất cho hàng container.' },
              { en: 'DPU (Delivered at Place Unloaded)', vi: 'Giao tại nơi đến đã dỡ hàng', desc: 'Điều kiện duy nhất bắt buộc người bán tự dỡ hàng xuống tại nơi đến.' },
              { en: 'Transfer of Risk', vi: 'Chuyển giao rủi ro', desc: 'Thời điểm trách nhiệm đối với hư hỏng/mất mát hàng hóa chuyển từ người bán sang người mua.' },
              { en: 'FIATA FBL', vi: 'Vận đơn đa phương thức FIATA', desc: 'Chứng từ giao nhận đa phương thức có thể chuyển nhượng do Forwarder phát hành.' },
            ],
            diagramConfig: {
              type: 'INCOTERMS_MATRIX',
              title: 'Ma trận Chuyển giao Chi phí & Rủi ro — Incoterms® 2020',
              caption: 'Minh họa trực quan 11 điều kiện từ EXW (trách nhiệm người bán tối thiểu) đến DDP (trách nhiệm tối đa).',
            },
            mindmap: {
              root: 'Incoterms® 2020',
              branches: [
                { label: 'Mọi phương thức (7)', children: ['EXW', 'FCA (On-board B/L)', 'CPT / CIP (ICC A)', 'DAP / DPU / DDP'] },
                { label: 'Đường biển (4)', children: ['FAS', 'FOB', 'CFR', 'CIF (ICC C)'] },
                { label: 'KHÔNG điều chỉnh', children: ['Quyền sở hữu', 'Thanh toán & Giá', 'Vi phạm hợp đồng'] },
              ],
            },
            exercises: [
              {
                prompt: 'Doanh nghiệp Việt Nam xuất khẩu lô hàng điện tử đóng container từ kho Bình Dương đi Frankfurt (Đức), giao tại cảng Cát Lái cho Forwarder do người mua chỉ định. Nên chọn FOB hay FCA?',
                answerHint: 'Xem xét địa điểm rủi ro chuyển giao khi container hạ bãi CY.',
                solution: 'Nên chọn FCA Cat Lai (Container Terminal), Incoterms® 2020. Rủi ro chuyển giao ngay khi container được giao cho người chuyên chở tại bãi CY thay vì chờ xếp lên tàu như FOB.',
              },
            ],
            inlineQuiz: [
              {
                question: 'Điểm khác biệt quan trọng về bảo hiểm giữa CIP và CIF trong Incoterms® 2020 là gì?',
                options: ['Cả hai đều yêu cầu ICC (C)', 'CIP mặc định tối thiểu ICC (A); CIF mặc định ICC (C)', 'CIF mặc định ICC (A); CIP không bắt buộc bảo hiểm', 'Cả hai đều không bắt buộc mua bảo hiểm'],
                correctIdx: 1,
                explanation: 'Theo ICC Pub. 723E (2020), CIP nâng mức bảo hiểm tối thiểu lên ICC (A) (All Risks), trong khi CIF giữ nguyên ICC (C).',
              },
              {
                question: 'Điều kiện nào sau đây bắt buộc người bán phải DỠ hàng tại địa điểm đến?',
                options: ['DAP', 'DDP', 'DPU', 'CFR'],
                correctIdx: 2,
                explanation: 'DPU (Delivered at Place Unloaded — thay thế DAT) là điều kiện duy nhất người bán chịu rủi ro và chi phí dỡ hàng tại nơi đến.',
              },
            ],
            references: [
              { title: 'Incoterms® 2020 Rules', org: 'International Chamber of Commerce (ICC)', version: 'Publication No. 723E (2020)', url: 'https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/' },
              { title: 'FIATA Minimum Standards – Module 01', org: 'FIATA', version: '2025 Framework', url: 'https://fiata.org/what-we-do/vocational-training/' },
            ],
            relatedLabSlug: 'export-documentation-lab',
            relatedCaseSlug: 'ff-incomplete-rfq-demdet',
            xpReward: 50,
          },
        ],
      },
    ],
  },
  {
    slug: 'international-trade-docs-lc',
    termNumber: 1,
    termTitleVi: 'Kỳ 1 · Nền tảng Thương mại & Giao nhận Quốc tế',
    termTitleEn: 'Term 1 · Trade & Forwarding Foundations',
    domain: 'Documentation',
    titleVi: 'Hợp đồng Ngoại thương, Thanh toán L/C & Bộ Chứng từ XNK',
    titleEn: 'Sales Contracts, L/C Payments & Trade Docs',
    level: 'BEGINNER',
    summaryVi: 'Cấu trúc Sales Contract, phương thức thanh toán T/T, D/P, D/A, L/C (UCP 600) và kỹ năng rà soát bộ chứng từ không sai lệch.',
    summaryEn: 'Understand export contracts, payment methods (T/T, D/P, L/C under UCP 600), and document discrepancy checks.',
    estimatedHours: 6,
    certTags: ['FIATA FDFF-M01', 'ICC-UCP600'],
    accentColor: 'navy',
    orderIndex: 2,
    chapters: [
      {
        code: 'CH-02',
        titleVi: 'Chương 1: Thanh toán Quốc tế & L/C (UCP 600)',
        titleEn: 'Chapter 1: Payments & Documentary Credits',
        descriptionVi: 'Quy trình mở L/C, thời hạn xuất trình chứng từ 21 ngày và nguyên tắc kiểm tra nghiêm ngặt.',
        lessons: [
          {
            slug: 'international-sales-contract-lc',
            titleVi: 'Hợp đồng Ngoại thương, Thanh toán L/C & Rà soát Chứng từ XNK',
            titleEn: 'Sales Contracts, Letter of Credit (UCP 600) & Trade Docs',
            blueprintCode: 'FDFF-M01 · UCP-600',
            estimatedMinutes: 25,
            objectives: [
              'So sánh mức độ rủi ro của T/T, Nhờ thu (D/P, D/A) và Tín dụng thư (L/C).',
              'Nắm nguyên tắc bất hợp lệ L/C theo quy tắc UCP 600 và ISBP 821.',
              'Kiểm tra chéo các trường dữ liệu bắt buộc giữa Invoice, Packing List, B/L và C/O.',
            ],
            foundationVi:
              'Trong thương mại quốc tế, sự cách biệt địa lý khiến người mua sợ trả tiền mà không nhận hàng, còn người bán sợ giao hàng mà không thu được tiền. Hệ thống thanh toán quốc tế (T/T, Collection D/P–D/A, Letter of Credit) ra đời để cân bằng rủi ro đó. L/C (Letter of Credit) là cam kết thanh toán có điều kiện của Ngân hàng phát hành nếu người bán xuất trình bộ chứng từ phù hợp hoàn toàn với các điều khoản của L/C.',
            internationalStdVi:
              'UCP 600 (ICC Publication No. 600) điều chỉnh L/C với 3 nguyên tắc vàng: (1) Độc lập với hợp đồng mua bán (ngân hàng chỉ giao dịch trên chứng từ, không xem hàng thật); (2) Thời hạn xuất trình mặc định là 21 ngày dương lịch kể từ ngày giao hàng (Shipment Date), nhưng không muộn hơn ngày hết hạn L/C; (3) Ngân hàng có tối đa 5 ngày làm việc tiếp theo để kiểm tra tính hợp lệ bộ chứng từ.',
            vietnamPracticeVi:
              'Tại Việt Nam, doanh nghiệp xuất khẩu nông sản, thủy sản, dệt may đi EU/Mỹ/Nhật thường yêu cầu T/T cọc 30% + 70% against B/L copy hoặc L/C không hủy ngang (Irrevocable L/C). Khi kiểm tra bộ chứng từ, lỗi phổ biến nhất là: sai 1 ký tự tên/địa chỉ Consignee, lệch trọng lượng Net/Gross giữa P/L và B/L, hoặc xuất trình trễ hạn "Latest Shipment Date".',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Luôn đề nghị hãng tàu cấp Draft B/L ít nhất 48 giờ trước tàu chạy để đối chiếu với điều kiện L/C (Notify Party, Port of Discharge, Goods Description, Clean On-Board).',
            examples: [
              { title: 'Phí bất hợp lệ L/C (Discrepancy Fee)', detail: 'Một lỗi chính tả nhỏ "ABC Trading" vs "ABC Tradings" có thể khiến ngân hàng trừ $75–$120 và trì hoãn thanh toán 7–14 ngày.', metric: '$75–$120/lỗi' },
            ],
            workflowSteps: [
              { step: 1, title: 'Ký Hợp đồng ngoại thương', detail: 'Chốt Incoterms, quy cách hàng, điều khoản thanh toán L/C.' },
              { step: 2, title: 'Kiểm tra Draft L/C (MT700)', detail: 'Soát các trường 44C (Latest Shipment), 44E/F (POL/POD), 45A (Mô tả hàng), 46A (Chứng từ yêu cầu).' },
              { step: 3, title: 'Giao hàng & Lập bộ chứng từ gốc', detail: 'Đồng bộ CI, P/L, B/L, Insurance, C/O khớp từng ký tự với L/C.' },
              { step: 4, title: 'Xuất trình ngân hàng (≤21 ngày)', detail: 'Kiểm tra lại bằng checklist trước khi gửi qua ngân hàng thông báo.' },
            ],
            terminology: [
              { en: 'Clean On-Board B/L', vi: 'Vận đơn sạch đã xếp hàng', desc: 'Vận đơn không có ghi chú xấu về tình trạng bao bì/hàng hóa và xác nhận đã xếp lên tàu.' },
              { en: 'Commercial Invoice (CI)', vi: 'Hóa đơn thương mại', desc: 'Chứng từ thanh toán do người bán phát hành, ghi trị giá, đơn giá, Incoterms.' },
              { en: 'Packing List (P/L)', vi: 'Phiếu đóng gói', desc: 'Chi tiết số kiện, kích thước, Net Weight, Gross Weight, CBM từng loại hàng.' },
            ],
            diagramConfig: {
              type: 'SHIPMENT_FLOW',
              title: 'Luồng Hàng hóa – Chứng từ – Thanh toán L/C',
              caption: 'Mô tả sự phối hợp giữa Shipper, Consignee, Issuing/Advising Bank và Carrier theo UCP 600.',
            },
            mindmap: {
              root: 'Chứng từ & L/C',
              branches: [
                { label: 'Chứng từ cốt lõi', children: ['Sales Contract', 'Commercial Invoice', 'Packing List', 'B/L / AWB & C/O'] },
                { label: 'Thanh toán QT', children: ['T/T (Telegraphic Transfer)', 'D/P & D/A', 'L/C (UCP 600)'] },
              ],
            },
            exercises: [
              { prompt: 'Nếu tàu khởi hành ngày 01/05 và L/C hết hạn ngày 30/05 (không ghi rõ period for presentation), hạn chót xuất trình chứng từ là ngày nào?', answerHint: 'Áp dụng quy tắc mặc định 21 ngày theo Điều 14c UCP 600.', solution: 'Ngày 22/05 (21 ngày dương lịch kể từ ngày giao hàng 01/05).' },
            ],
            inlineQuiz: [
              {
                question: 'Theo UCP 600, ngân hàng kiểm tra bộ chứng từ dựa trên căn cứ nào?',
                options: ['Kiểm tra thực tế hàng trong container', 'Chỉ kiểm tra bề mặt bộ chứng từ (strict compliance)', 'Gọi điện hỏi hãng tàu xem hàng tốt không', 'Dựa vào email trao đổi miệng giữa 2 bên'],
                correctIdx: 1,
                explanation: 'Ngân hàng giao dịch bằng chứng từ, không giao dịch bằng hàng hóa (Điều 5 UCP 600).',
              },
            ],
            references: [
              { title: 'UCP 600 (Uniform Customs and Practice for Documentary Credits)', org: 'ICC', version: 'Pub. No. 600', url: 'https://iccwbo.org/' },
            ],
            relatedLabSlug: 'export-documentation-lab',
            relatedCaseSlug: 'ie-invoice-pl-discrepancy',
            xpReward: 45,
          },
        ],
      },
    ],
  },
  {
    slug: 'maritime-containers-standards',
    termNumber: 1,
    termTitleVi: 'Kỳ 1 · Nền tảng Thương mại & Giao nhận Quốc tế',
    termTitleEn: 'Term 1 · Trade & Forwarding Foundations',
    domain: 'Ocean Freight',
    titleVi: 'Tiêu chuẩn Container Hàng hải & Mã hóa ISO 6346',
    titleEn: 'Maritime Containers & ISO 6346 Standards',
    level: 'BEGINNER',
    summaryVi: 'Cấu tạo số container theo ISO 6346, biển an toàn CSC, kích thước lọt lòng 20\'GP/40\'GP/40\'HC/Reefer/OT/FR và quy định SOLAS VGM.',
    summaryEn: 'Decode ISO 6346 container IDs, CSC plates, container specs, and SOLAS VGM compliance.',
    estimatedHours: 4,
    certTags: ['FIATA FDFF-M03', 'FIATA FDFF-M13'],
    accentColor: 'navy',
    orderIndex: 3,
    chapters: [
      {
        code: 'CH-03',
        titleVi: 'Chương 1: Phân loại & Kỹ thuật Container',
        titleEn: 'Chapter 1: Container Types & ISO Coding',
        descriptionVi: 'Chọn đúng thiết bị container cho từng loại hàng hóa xuất nhập khẩu.',
        lessons: [
          {
            slug: 'maritime-containers-iso6346',
            titleVi: 'Container Hàng hải, ISO 6346 & Quy định Khai báo VGM',
            titleEn: 'Maritime Containers, ISO 6346 & SOLAS VGM',
            blueprintCode: 'FDFF-M03 · FDFF-M13',
            estimatedMinutes: 20,
            objectives: [
              'Đọc hiểu cấu trúc 11 ký tự của số container chuẩn ISO 6346 (Owner Code, Category U/J/Z, Serial, Check Digit).',
              'Nắm thông số thể tích sử dụng thực tế & tải trọng tối đa của 20\'GP, 40\'GP, 40\'HC và 40\'RF.',
              'Tính đúng Verified Gross Mass (VGM) theo 2 phương pháp của SOLAS.',
            ],
            foundationVi:
              'Container hóa đã cách mạng hóa thương mại toàn cầu từ năm 1956. Mỗi container quốc tế mang mã số định danh duy nhất 11 ký tự theo chuẩn ISO 6346: 3 chữ cái mã chủ sở hữu (VD: MSC, HLC, CMA), 1 chữ cái phân loại (U = Freight Container), 6 chữ số sê-ri và 1 chữ số kiểm tra (Check Digit) trong ô vuông.',
            internationalStdVi:
              'Từ 01/07/2016, Công ước IMO SOLAS Chương VI Quy tắc 2 bắt buộc Shipper cung cấp VGM (Verified Gross Mass) trước khi container được xếp lên tàu: Phương pháp 1 (cân toàn bộ container đã đóng hàng + xe trừ xác xe); Phương pháp 2 (cân từng kiện hàng + vật liệu chèn lót/pallet + cộng Tare Weight ghi trên cửa container).',
            vietnamPracticeVi:
              'Tại các cảng lớn Việt Nam (Cát Lái, Cái Mép, Lạch Huyện), hãng tàu chốt giờ cắt máng VGM (VGM Cut-off) cùng hoặc trước CY Cut-off. Khai sai lệch VGM vượt ngưỡng cho phép có thể bị từ chối xếp tàu (Roll container) và chịu phí cân/lưu bãi.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Lưu ý quy tắc "Nặng chọn 20\', Nhẹ/Cồng kềnh chọn 40\'HC": giá cước cont 20\'GP đôi khi chỉ thấp hơn 40\'HC ~20–30% nhưng tải trọng cho phép tối đa của 20\'GP vẫn rất cao (~28 tấn).',
            examples: [
              { title: 'Tính VGM lô Cà phê 20\'GP', detail: 'Net 18,000 kg + bao đay 300 kg + Tare 2,200 kg = 20,500 kg.', metric: '20,500 kg VGM' },
            ],
            workflowSteps: [
              { step: 1, title: 'Chọn loại container phù hợp', detail: 'Hàng khô nặng → 20\'GP | Hàng nhẹ cồng kềnh → 40\'HC | Đông lạnh → Reefer | Quá khổ → OT/FR.' },
              { step: 2, title: 'Kiểm tra tình trạng rỗng', detail: 'Soát sàn, nóc, gioăng cửa, tránh mùi lạ và rò ánh sáng (light test).' },
              { step: 3, title: 'Đóng hàng & Bấm Seal', detail: 'Chụp ảnh cửa mở/đóng/seal và ghi nhận Tare Weight trên cửa.' },
              { step: 4, title: 'Nộp VGM trước Cut-off', detail: 'Gửi qua cổng điện tử hãng tàu hoặc ePort.' },
            ],
            terminology: [
              { en: 'Tare Weight', vi: 'Khối lượng vỏ container rỗng', desc: 'Trọng lượng bản thân container ghi trên cửa (20\'GP ~2.2T; 40\'HC ~3.75T).' },
              { en: 'Payload', vi: 'Tải trọng hàng hóa tối đa', desc: 'Max Gross Weight trừ Tare Weight.' },
              { en: 'CSC Plate', vi: 'Biển chứng nhận an toàn container', desc: 'Công ước quốc tế về container an toàn (1972).' },
            ],
            diagramConfig: { type: 'CONTAINER_SPECS', title: 'So sánh Thông số Kỹ thuật Container Chuẩn ISO', caption: 'Thể tích thực tế sử dụng (Usable CBM) & Payload của 20\'GP, 40\'GP, 40\'HC, 40\'RF.' },
            mindmap: { root: 'ISO Container', branches: [{ label: 'Mã ISO 6346', children: ['3 chữ chủ sở hữu', 'U/J/Z phân loại', '6 số serial', '1 Check digit'] }, { label: 'VGM (SOLAS)', children: ['Method 1: Cân cả cont', 'Method 2: Hàng + Pallet + Tare'] }] },
            exercises: [{ prompt: 'Hàng có thể tích 63 CBM, nặng 10 tấn. Nên dùng container nào?', answerHint: 'So sánh usable CBM của 40\'GP (58) vs 40\'HC (68).', solution: 'Chọn 1×40\'HC (cao lọt lòng 2.69m, usable ~68 CBM).' }],
            inlineQuiz: [{ question: 'Chữ cái thứ 4 (Category Identifier) phổ biến nhất trên container chở hàng quốc tế là?', options: ['A', 'U', 'C', 'X'], correctIdx: 1, explanation: 'U = Freight Container; J = thiết bị tháo rời đi kèm; Z = rơ-moóc/chassis.' }],
            references: [{ title: 'SOLAS Chapter VI, Regulation 2 (VGM)', org: 'IMO', version: 'Effective 01/07/2016', url: 'https://www.imo.org/en/OurWork/Safety/Pages/Verification-of-the-gross-mass.aspx' }],
            relatedLabSlug: 'ocean-shipping-ops-lab',
            xpReward: 40,
          },
        ],
      },
    ],
  },

  // ============ TERM 2: KHAI THÁC VẬN TẢI, HẢI QUAN & BẢO HIỂM ============
  {
    slug: 'ocean-freight-operations',
    termNumber: 2,
    termTitleVi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm',
    termTitleEn: 'Term 2 · Transport Ops, Customs & Insurance',
    domain: 'Ocean Freight',
    titleVi: 'Khai thác Vận tải Biển (FCL, LCL, Bill of Lading & DEM/DET)',
    titleEn: 'Ocean Freight Operations (FCL/LCL, B/L & DEM/DET)',
    level: 'INTERMEDIATE',
    summaryVi: 'Quy trình 12 bước lô hàng đường biển, phân biệt MBL/HBL, Original/Telex/Seaway, tính cước LCL W/M và kiểm soát phụ phí DEM/DET/Storage.',
    summaryEn: 'End-to-end 12-step ocean shipping workflow, B/L types, W/M freight pricing, and DEM/DET/Storage management.',
    estimatedHours: 8,
    certTags: ['FIATA FDFF-M02', 'ASCM CLTD'],
    accentColor: 'teal',
    orderIndex: 4,
    chapters: [
      {
        code: 'CH-04',
        titleVi: 'Chương 1: FCL/LCL & Vận đơn Đường biển',
        titleEn: 'Chapter 1: FCL/LCL & Bill of Lading',
        descriptionVi: 'Quy trình khai thác, phát hành vận đơn và quản lý phụ phí cảng.',
        lessons: [
          {
            slug: 'ocean-freight-fcl-lcl-bl',
            titleVi: 'Vận tải Biển FCL/LCL, Bill of Lading & Kiểm soát DEM/DET',
            titleEn: 'Ocean Freight FCL/LCL, B/L & DEM/DET Control',
            blueprintCode: 'FDFF-M02 · CLTD-06',
            estimatedMinutes: 30,
            objectives: [
              'So sánh chi tiết chi phí và rủi ro giữa FCL (CY/CY) và LCL (CFS/CFS).',
              'Phân biệt chức năng pháp lý và rủi ro của Original B/L, Surrendered/Telex Release và Sea Waybill.',
              'Hiểu rõ bản chất và cách phòng tránh 3 loại phí: Demurrage (DEM), Detention (DET) và Storage.',
            ],
            foundationVi:
              'Vận tải biển đảm nhận hơn 80% khối lượng thương mại quốc tế. Bill of Lading (B/L) có 3 chức năng pháp lý nền tảng: (1) Biên lai xác nhận đã nhận hàng để vận chuyển; (2) Bằng chứng về hợp đồng vận tải; (3) Chứng từ sở hữu hàng hóa (Title Document — áp dụng cho B/L theo lệnh/có thể chuyển nhượng).',
            internationalStdVi:
              'Quy tắc cước hàng lẻ LCL áp dụng nguyên tắc Revenue Ton (W/M): so sánh giữa 1 tấn (1,000 kg) và 1 CBM, cái nào lớn hơn sẽ tính tiền theo cái đó. Về vận đơn: phân biệt Master B/L (do Shipping Line cấp cho Forwarder) và House B/L (do Forwarder cấp cho Shipper). Công ước Hague-Visby / Hamburg / Rotterdam điều chỉnh giới hạn trách nhiệm người chuyên chở đường biển.',
            vietnamPracticeVi:
              'Tại các cảng Việt Nam (Cát Lái, Cái Mép, Hải Phòng, Đà Nẵng), khách hàng cần đặc biệt lưu ý 3 khoản phí phát sinh khi chậm lấy hàng: (1) DEM (Demurrage): phí hãng tàu thu khi giữ cont quá Free Time TRONG bãi cảng; (2) DET (Detention): phí hãng tàu thu khi giữ cont quá Free Time NGOÀI cảng (tại kho khách); (3) Storage: phí lưu bãi do CẢNG thu trực tiếp.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Mẹo nghề Pricing/CS: Với lô hàng dễ bị trễ thông quan (như hàng thực phẩm cần kiểm tra chuyên ngành), luôn đàm phán xin 14 ngày Free DEM/DET combined trước khi cấp Booking.',
            examples: [
              { title: 'So sánh LCL 16 CBM đi Singapore', detail: 'Nếu cước LCL $22/RT = $352 + CFS destination cao ($400+), hãy luôn so sánh tổng chi phí với thuê nguyên cont 20\'GP!', metric: 'LCL vs FCL Break-even' },
            ],
            workflowSteps: [
              { step: 1, title: 'Tiếp nhận RFQ & Tư vấn FCL/LCL', detail: 'Tính CBM, Gross Weight, chọn thiết bị và lịch tàu.' },
              { step: 2, title: 'Booking Request → Confirmation', detail: 'Kiểm tra kỹ ETD, ETA, Closing Time, SI/VGM Cut-off.' },
              { step: 3, title: 'Kéo container & Hạ bãi + Khai VGM', detail: 'Giám sát đóng hàng, bấm seal và nộp VGM trước giờ cắt.' },
              { step: 4, title: 'Gửi SI → Duyệt Draft B/L → Phát hành', detail: 'Đối chiếu chéo tên tàu, số cont/seal, Freight Prepaid/Collect.' },
              { step: 5, title: 'Tracking → Arrival Notice → D/O', detail: 'Theo dõi chuyển tải, đóng local charges cảng đích và lấy lệnh giao hàng.' },
            ],
            terminology: [
              { en: 'Telex Release / Surrendered B/L', vi: 'Điện giao hàng', desc: 'Shipper nộp lại B/L gốc tại đầu xuất để hãng tàu giải phóng hàng điện tử tại cảng đích.' },
              { en: 'Sea Waybill (SWB)', vi: 'Giấy gửi hàng đường biển', desc: 'Chứng từ không chuyển nhượng, nhận hàng nhanh cho giao dịch tin cậy (công ty mẹ–con / trả trước).' },
              { en: 'Demurrage (DEM)', vi: 'Phí lưu container tại cảng', desc: 'Thu bởi hãng tàu khi cont quá Free Time bên trong cảng.' },
              { en: 'Detention (DET)', vi: 'Phí lưu vỏ container ngoài cảng', desc: 'Thu bởi hãng tàu khi giữ cont quá Free Time ngoài cảng.' },
            ],
            diagramConfig: { type: 'SHIPMENT_FLOW', title: 'Quy trình 12 Bước Khai thác Lô hàng Đường biển FCL', caption: 'Từ tiếp nhận Booking đến nhận Arrival Notice, lấy D/O và trả vỏ rỗng.' },
            mindmap: { root: 'Ocean Freight', branches: [{ label: 'Hình thức', children: ['FCL (CY/CY)', 'LCL (CFS/CFS – W/M)'] }, { label: 'Bill of Lading', children: ['Original B/L', 'Telex Release', 'Sea Waybill'] }, { label: 'Overstay Fees', children: ['DEM (Trong cảng)', 'DET (Ngoài cảng)', 'Storage (Phí cảng)'] }] },
            exercises: [{ prompt: 'Lô hàng 6 tấn, 9.5 CBM đi LCL, giá $20/RT. Cước biển chính là bao nhiêu?', answerHint: 'max(6 MT, 9.5 CBM) = 9.5 RT.', solution: '9.5 RT × $20 = $190.' }],
            inlineQuiz: [{ question: 'Chứng từ nào KHÔNG thể chuyển nhượng (non-negotiable) và KHÔNG có chức năng sở hữu hàng hóa?', options: ['Order Original B/L', 'Sea Waybill', 'Negotiable FIATA FBL', 'To Order of Bank B/L'], correctIdx: 1, explanation: 'Sea Waybill không chuyển nhượng; hãng tàu giao thẳng cho Consignee nêu tên.' }],
            references: [{ title: 'FIATA Minimum Standards – Module 02 (Maritime)', org: 'FIATA', version: '2025 Framework', url: 'https://fiata.org/' }, { title: 'Bộ luật Hàng hải Việt Nam', org: 'Quốc hội', version: '95/2015/QH13', url: 'https://vbpl.vn' }],
            relatedLabSlug: 'ocean-shipping-ops-lab',
            relatedCaseSlug: 'ff-blank-sailing-delay',
            xpReward: 50,
          },
        ],
      },
    ],
  },
  {
    slug: 'air-freight-operations-course',
    termNumber: 2,
    termTitleVi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm',
    termTitleEn: 'Term 2 · Transport Ops, Customs & Insurance',
    domain: 'Air Freight',
    titleVi: 'Vận tải Hàng không, Biểu cước TACT & Air Waybill',
    titleEn: 'Air Cargo Operations, TACT Pricing & AWB',
    level: 'INTERMEDIATE',
    summaryVi: 'Nguyên lý chia 6.000 chuẩn IATA, quy tắc tối ưu Breakpoint, phân biệt MAWB/HAWB, ULD và chấp nhận hàng đặc biệt.',
    summaryEn: 'IATA volumetric formula, weight-break optimization, MAWB vs HAWB, ULD types, and cargo acceptance.',
    estimatedHours: 6,
    certTags: ['FIATA FDFF-M07', 'IATA-CI'],
    accentColor: 'navy',
    orderIndex: 5,
    chapters: [
      {
        code: 'CH-05',
        titleVi: 'Chương 1: Tính cước TACT & Vận đơn Hàng không',
        titleEn: 'Chapter 1: TACT Pricing & Air Waybill',
        descriptionVi: 'Tối ưu chi phí hàng air và đọc hiểu MAWB/HAWB.',
        lessons: [
          {
            slug: 'air-cargo-awb-pricing',
            titleVi: 'Chargeable Weight, Breakpoint TACT & Lập Vận đơn AWB',
            titleEn: 'Air Chargeable Weight, Breakpoints & AWB',
            blueprintCode: 'FDFF-M07 · IATA-04',
            estimatedMinutes: 25,
            objectives: [
              'Tính chính xác Volumetric Weight và Chargeable Weight (làm tròn 0.5 kg chuẩn IATA).',
              'Áp dụng quy tắc Breakpoint để hạ tổng cước hợp pháp cho khách hàng.',
              'Phân biệt MAWB và HAWB, và lý do AWB không phải chứng từ sở hữu hàng hóa.',
            ],
            foundationVi:
              'Vận tải hàng không phù hợp hàng giá trị cao, hàng khẩn cấp, dễ hỏng (PER) hoặc mẫu thời trang. Do tải trọng và thể tích khoang bụng tàu bay (Belly Cargo) hạn chế nghiêm ngặt, hãng bay tính cước dựa trên giá trị lớn hơn giữa Trọng lượng thực (Gross Weight) và Trọng lượng quy đổi thể tích (Volumetric Weight).',
            internationalStdVi:
              'Theo quy tắc IATA TACT: Volumetric Weight (kg) = (L × W × H cm) / 6,000 (tương đương 1 CBM ≈ 166.67 kg). Ngược lại chuyển phát nhanh Express (DHL/FedEx/UPS) dùng hệ số chia 5,000. Biểu cước gồm các nấc: Minimum (M), Normal (-45 kg), Quantity (+45, +100, +300, +500, +1000 kg). Theo quy tắc Breakpoint: luôn so sánh CW × Rate hiện tại với Trọng lượng đầu nấc cao hơn × Rate nấc đó, lấy mức THẤP hơn!',
            vietnamPracticeVi:
              'Tại các cảng hàng không lớn Việt Nam (SGN – TCS/SCSC, HAN – NCTS/ACSV/ALSC), hàng xuất phải qua soi chiếu an ninh X-ray trước khi chất mâm ULD. Hàng điện tử có Pin Lithium bắt buộc kèm MSDS và báo cáo UN 38.3 từ đơn vị được công nhận.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Khác với Bill of Lading đường biển, Air Waybill (AWB) là chứng từ KHÔNG chuyển nhượng (non-negotiable) — người nhận chỉ cần xuất trình giấy tờ tùy thân/ủy quyền khớp Consignee để nhận hàng tại kho sân bay.',
            examples: [
              { title: 'Bẫy Breakpoint 42 kg vs 45 kg', detail: '42 kg × $5.40 = $226.80 vs khai 45 kg × $4.15 = $186.75 ⇒ Tiết kiệm $40.05 ngay lập tức!', metric: '-$40.05 (17.7%)' },
            ],
            workflowSteps: [
              { step: 1, title: 'Đo kích thước & cân GW', detail: 'Tính VW chia 6,000 → chọn CW = max(GW, VW).' },
              { step: 2, title: 'Kiểm tra Breakpoint TACT', detail: 'Đối chiếu tổng cước nấc hiện tại vs nấc kế tiếp.' },
              { step: 3, title: 'Đặt chỗ (AWB Booking) & Nộp hàng', detail: 'Đưa hàng vào kho TCS/SCSC/NCTS soi chiếu an ninh.' },
              { step: 4, title: 'Phát hành MAWB/HAWB & e-AWB', detail: 'Gửi Pre-alert cho đại lý sân bay đích.' },
            ],
            terminology: [
              { en: 'Chargeable Weight (CW)', vi: 'Trọng lượng tính cước', desc: 'max(Gross Weight, Volumetric Weight), làm tròn 0.5 kg chuẩn IATA.' },
              { en: 'ULD (Unit Load Device)', vi: 'Thiết bị chất xếp hàng không', desc: 'Mâm PMC hoặc thùng AKE chuyên dụng khớp khoang máy bay.' },
              { en: 'MAWB / HAWB', vi: 'Vận đơn chủ / Vận đơn nhà', desc: 'MAWB do Airline phát hành; HAWB do Forwarder phát hành cho từng khách.' },
            ],
            diagramConfig: { type: 'AIR_WEIGHT', title: 'Cơ chế So sánh GW vs VW & Breakpoint IATA TACT', caption: 'Trực quan hóa điểm hòa vốn giữa trọng lượng thực và nấc giá Q45/Q100.' },
            mindmap: { root: 'Air Cargo', branches: [{ label: 'Hệ số quy đổi', children: ['Air IATA: ÷6,000', 'Express: ÷5,000'] }, { label: 'Nấc cước', children: ['M / N (-45kg)', '+45 / +100 / +300', '+500 / +1000'] }] },
            exercises: [{ prompt: 'Tính CW của 4 thùng (60×50×40 cm), GW 15 kg/thùng.', answerHint: 'VW = (4×60×50×40)/6000.', solution: 'GW = 60 kg; VW = 80 kg ⇒ CW = 80 kg.' }],
            inlineQuiz: [{ question: 'Hệ số chia thể tích chuẩn IATA cho vận tải hàng không quốc tế thông thường là?', options: ['3,000', '5,000', '6,000', '1,000'], correctIdx: 2, explanation: 'IATA quy định 6,000 cm³/kg (≈166.67 kg/CBM). Courier/Express dùng 5,000.' }],
            references: [{ title: 'IATA TACT Rules & Cargo Introductory', org: 'IATA', version: 'Official Reference', url: 'https://www.iata.org/en/publications/store/tact/' }],
            relatedLabSlug: 'air-freight-ops-lab',
            xpReward: 50,
          },
        ],
      },
    ],
  },
  {
    slug: 'vietnam-customs-clearance-course',
    termNumber: 2,
    termTitleVi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm',
    termTitleEn: 'Term 2 · Transport Ops, Customs & Insurance',
    domain: 'Customs',
    titleVi: 'Thủ tục Hải quan Việt Nam, Mã HS, C/O & Tính Thuế XNK',
    titleEn: 'Vietnam Customs Procedures, HS 2022, C/O & Duties',
    level: 'INTERMEDIATE',
    summaryVi: 'Cập nhật mô hình Cục Hải quan từ 01/03/2025, quy trình Thông tư 38/2015 sửa đổi bởi Thông tư 39/2018, phân luồng Xanh–Vàng–Đỏ và xuất xứ C/O (NĐ 31/2018).',
    summaryEn: 'Updated 2025 Vietnam Customs structure, Circular 39/2018 procedures, HS classification, duty calculation, and C/O rules.',
    estimatedHours: 8,
    certTags: ['FIATA FDFF-M09', 'VN-CUSTOMS'],
    accentColor: 'signal',
    orderIndex: 6,
    chapters: [
      {
        code: 'CH-06',
        titleVi: 'Chương 1: Khung Pháp lý & Quy trình Thông quan VNACCS',
        titleEn: 'Chapter 1: Legal Framework & e-Customs Flow',
        descriptionVi: 'Cập nhật cơ cấu tổ chức 2025, tính thuế CIF và xử lý phân luồng.',
        lessons: [
          {
            slug: 'vietnam-customs-clearance-tt39',
            titleVi: 'Quy trình Hải quan Việt Nam, Mã HS & C/O Ưu đãi',
            titleEn: 'Vietnam Customs Clearance, HS 2022 & Preferential C/O',
            blueprintCode: 'FDFF-M09 · TT39/2018 · QĐ382/2025',
            estimatedMinutes: 30,
            objectives: [
              'Cập nhật đúng tên cơ quan quản lý mới: Cục Hải quan (Bộ Tài chính) theo NĐ 29/2025/NĐ-CP & QĐ 382/QĐ-BTC.',
              'Thực hiện đúng quy trình phân luồng Xanh – Vàng – Đỏ trên hệ thống điện tử.',
              'Nắm công thức tính Thuế Nhập khẩu, TTĐB và VAT trên trị giá CIF.',
            ],
            foundationVi:
              'Thủ tục hải quan bảo đảm 2 mục tiêu song song: tạo thuận lợi thương mại hợp pháp và kiểm soát an ninh/thu thuế đúng luật. Doanh nghiệp thực hiện khai báo điện tử qua hệ thống VNACCS/VCIS trước hoặc khi hàng đến cửa khẩu.',
            internationalStdVi:
              'Việt Nam là thành viên của Tổ chức Hải quan Thế giới (WCO), áp dụng Công ước Kyoto sửa đổi (RKC), danh mục mã hàng Harmonized System (HS 2022) với 6 quy tắc phân loại tổng quát (GRI 1–6), và 6 phương pháp xác định trị giá hải quan theo Hiệp định Trị giá WTO.',
            vietnamPracticeVi:
              'CẬP NHẬT TỔ CHỨC (Hiệu lực 01/03/2025): Theo Nghị định 29/2025/NĐ-CP (24/02/2025) và Quyết định 382/QĐ-BTC (26/02/2025), ngành Hải quan được tổ chức lại từ "Tổng cục Hải quan" thành **Cục Hải quan** trực thuộc Bộ Tài chính theo mô hình 3 cấp (Trung ương và các Chi cục Hải quan khu vực). Thủ tục, kiểm tra, giám sát và thuế XNK vẫn dẫn chiếu Luật Hải quan 54/2014/QH13 và Thông tư 38/2015/TT-BTC (sửa đổi, bổ sung bởi Thông tư 39/2018/TT-BTC ngày 20/04/2018). Về xuất xứ C/O: thực hiện theo Luật Quản lý ngoại thương 05/2017/QH14, Nghị định 69/2018/NĐ-CP và Nghị định 31/2018/NĐ-CP (nộp điện tử qua ecosys.gov.vn / co.moit.gov.vn).',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'LƯU Ý BẮT BUỘC: Văn bản thuế và kiểm tra chuyên ngành thay đổi thường xuyên theo từng năm — luôn tra cứu lại hiệu lực văn bản chính thức tại Cổng thông tin Cục Hải quan (customs.gov.vn) hoặc Bộ Công Thương (moit.gov.vn) trước khi khai báo tờ khai thực tế.',
            examples: [
              { title: 'Tối ưu thuế nhờ C/O Form CPTPP', detail: 'Lô máy bơm CIF 540 triệu VND: Thuế NK giảm từ 5% (27tr) xuống 0% → tiết kiệm cả 2.7tr VAT đi kèm = 29.7 triệu VND!', metric: '-29.7tr VND' },
            ],
            workflowSteps: [
              { step: 1, title: 'Kiểm tra bộ chứng từ & Chính sách mặt hàng', detail: 'Xác định HS Code, giấy phép, kiểm tra chuyên ngành (nếu có).' },
              { step: 2, title: 'Truyền tờ khai điện tử (IDA/IDC)', detail: 'Phân loại tự động ra luồng Xanh, Vàng hoặc Đỏ.' },
              { step: 3, title: 'Xử lý luồng & Nộp thuế', detail: 'Luồng Xanh: nộp thuế/qua KVGS | Luồng Vàng: nộp hồ sơ KT | Luồng Đỏ: kiểm hóa thực tế.' },
              { step: 4, title: 'Thông quan & Lấy hàng khỏi cảng', detail: 'In mã vạch tờ khai, thanh lý cảng (ePort) và kéo container về kho.' },
            ],
            terminology: [
              { en: 'HS Code (Harmonized System)', vi: 'Mã số phân loại hàng hóa', desc: '6 số đầu chuẩn toàn cầu WCO; Việt Nam dùng 8 số (hoặc 10 số theo biểu thuế chi tiết).' },
              { en: 'Green / Yellow / Red Lane', vi: 'Phân luồng Xanh / Vàng / Đỏ', desc: 'Xanh: miễn KT hồ sơ & thực tế; Vàng: KT chi tiết hồ sơ; Đỏ: KT hồ sơ & kiểm hóa thực tế.' },
              { en: 'Certificate of Origin (C/O)', vi: 'Giấy chứng nhận xuất xứ', desc: 'Cơ sở hưởng thuế suất ưu đãi FTA (D, E, AK, VK, EUR.1, CPTPP...).' },
            ],
            diagramConfig: { type: 'CUSTOMS_LANES', title: 'Sơ đồ Phân luồng Hải quan Xanh – Vàng – Đỏ (Mô phỏng)', caption: 'Quy trình xử lý tờ khai từ VNACCS đến quyết định thông quan và thanh lý cổng cảng.' },
            mindmap: { root: 'Hải quan VN', branches: [{ label: 'Tổ chức 2025', children: ['Cục Hải quan (BTC)', 'Chi cục HQ khu vực', 'QĐ 382/QĐ-BTC'] }, { label: 'Pháp lý lõi', children: ['TT 38/2015 & 39/2018', 'NĐ 31/2018 (C/O)', 'NĐ 69/2018'] }] },
            exercises: [{ prompt: 'Hàng nhập CIF = 100 triệu VND, thuế NK 10%, VAT 10%. Tính tổng tiền thuế phải nộp.', answerHint: 'VAT tính trên (CIF + Thuế NK).', solution: 'Thuế NK = 10tr; VAT = (100 + 10) × 10% = 11tr ⇒ Tổng thuế = 21 triệu VND.' }],
            inlineQuiz: [{ question: 'Từ ngày 01/03/2025 theo QĐ 382/QĐ-BTC và NĐ 29/2025/NĐ-CP, cơ quan hải quan cấp Bộ mang tên gọi là gì?', options: ['Tổng cục Hải quan', 'Cục Hải quan (trực thuộc Bộ Tài chính)', 'Bộ Hải quan', 'Vụ Xuất nhập khẩu'], correctIdx: 1, explanation: 'Theo sắp xếp tinh gọn bộ máy năm 2025, cơ quan đổi mô hình thành Cục Hải quan trực thuộc Bộ Tài chính.' }],
            references: [
              { title: 'Nghị định 29/2025/NĐ-CP & Quyết định 382/QĐ-BTC', org: 'Chính phủ / Bộ Tài chính', version: 'Hiệu lực 01/03/2025', url: 'https://chinhphu.vn' },
              { title: 'Thông tư 39/2018/TT-BTC (sửa đổi TT 38/2015)', org: 'Bộ Tài chính', version: '20/04/2018', url: 'https://chinhphu.vn' },
              { title: 'Nghị định 31/2018/NĐ-CP (Xuất xứ hàng hóa)', org: 'Chính phủ / Bộ Công Thương', version: '08/03/2018', url: 'https://ecosys.gov.vn' },
            ],
            relatedLabSlug: 'customs-clearance-lab',
            relatedCaseSlug: 'ie-wrong-hs-co-rejection',
            xpReward: 60,
          },
        ],
      },
    ],
  },
  {
    slug: 'road-rail-multimodal-course',
    termNumber: 2,
    termTitleVi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm',
    termTitleEn: 'Term 2 · Transport Ops, Customs & Insurance',
    domain: 'Transportation',
    titleVi: 'Vận tải Đường bộ, Đường sắt, Thủy nội địa & Đa phương thức',
    titleEn: 'Road, Rail, Inland Waterway & Multimodal Transport',
    level: 'INTERMEDIATE',
    summaryVi: 'Tổng hợp 3 phương thức nội địa–liên vận và vai trò nhà điều hành MTO trong vận tải đa phương thức chuẩn FIATA M04–M06–M08.',
    summaryEn: 'Comprehensive guide to road (CMR), rail (CIM/SMGS), inland waterway barges, and multimodal transport operators (MTO).',
    estimatedHours: 5,
    certTags: ['FIATA FDFF-M04', 'FIATA FDFF-M05', 'FIATA FDFF-M06', 'FIATA FDFF-M08'],
    accentColor: 'navy',
    orderIndex: 7,
    chapters: [
      {
        code: 'CH-07',
        titleVi: 'Chương 1: Kết nối Đa phương thức',
        titleEn: 'Chapter 1: Intermodal & Multimodal Connectivity',
        descriptionVi: 'So sánh công ước CMR, CIM/SMGS và sà lan feeder nội địa.',
        lessons: [
          {
            slug: 'road-rail-multimodal-transport',
            titleVi: 'Đường bộ (CMR), Đường sắt (CIM/SMGS), Thủy nội địa & MTO',
            titleEn: 'Road, Rail, Barge & Multimodal Operations',
            blueprintCode: 'FDFF-M04 / M05 / M06 / M08',
            estimatedMinutes: 20,
            objectives: [
              'So sánh chi phí, tốc độ và công ước chứng từ của Đường bộ, Sắt, Thủy nội địa.',
              'Hiểu vai trò chịu trách nhiệm xuyên suốt (Single Liability) của MTO theo vận đơn FIATA FBL.',
            ],
            foundationVi:
              'Vận tải đa phương thức (Multimodal Transport) sử dụng từ ít nhất 2 phương thức vận tải trở lên dưới MỘT hợp đồng vận tải duy nhất do một Nhà điều hành vận tải đa phương thức (MTO) chịu trách nhiệm toàn trình.',
            internationalStdVi:
              'Các công ước cốt lõi: Đường bộ quốc tế (CMR Convention – châu Âu; GMS CBTA – Tiểu vùng sông Mê Kông); Đường sắt (CIM ở châu Âu, SMGS tuyến Á–Âu/Trung Quốc–Việt Nam); Đa phương thức (UNCTAD/ICC Rules & chứng từ FIATA FBL).',
            vietnamPracticeVi:
              'Tại Việt Nam, Bộ Xây dựng (sau hợp nhất quản lý hạ tầng vận tải năm 2025) định hướng đẩy mạnh vận tải thủy nội địa và sà lan feeder ĐBSCL/TP.HCM đi cảng nước sâu Cái Mép – Thị Vải nhằm giảm áp lực đường bộ và giảm chi phí logistics.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Giải pháp Sea–Air qua Dubai hoặc Singapore giúp giảm ~35–45% cước so với đi 100% Air và nhanh hơn 40% so với đi 100% Sea.',
            examples: [{ title: 'Sà lan Feeder Cát Lái ↔ Cái Mép', detail: 'Vận chuyển 100–200 TEU/chuyến, giảm chi phí nội địa ~25% và giảm phát thải CO2 mạnh so với xe đầu kéo.', metric: '-25% chi phí' }],
            workflowSteps: [
              { step: 1, title: 'Đánh giá tuyến đường & hạn giao', detail: 'Phân tích trade-off chi phí vs transit time vs CO2.' },
              { step: 2, title: 'Chọn tổ hợp phương thức', detail: 'Kết hợp Sà lan/Rail cho chặng dài + Trucking cho chặng đầu/cuối.' },
              { step: 3, title: 'Phát hành chứng từ xuyên suốt', detail: 'MTO cấp FIATA FBL hoặc Multimodal B/L.' },
            ],
            terminology: [
              { en: 'MTO (Multimodal Transport Operator)', vi: 'Người kinh doanh vận tải đa phương thức', desc: 'Đơn vị ký hợp đồng và chịu trách nhiệm xuyên suốt toàn bộ hành trình đa phương thức.' },
              { en: 'CMR / CIM / SMGS', vi: 'Giấy gửi hàng bộ / sắt quốc tế', desc: 'Bộ chứng từ pháp lý chuẩn theo từng hành lang quốc tế.' },
            ],
            diagramConfig: { type: 'SHIPMENT_FLOW', title: 'Hành lang Vận tải Đa phương thức (Road – Barge – Sea – Rail)', caption: 'Mô hình kết nối một hợp đồng, một chứng từ FIATA FBL xuyên suốt.' },
            mindmap: { root: 'Multimodal', branches: [{ label: 'Đường bộ', children: ['Door-to-door', 'CMR'] }, { label: 'Đường sắt', children: ['CIM / SMGS', 'Hành lang Á–Âu'] }, { label: 'Thủy nội địa', children: ['Sà lan feeder', 'Chi phí thấp'] }] },
            exercises: [{ prompt: 'Hàng xuất khẩu điện tử từ Bắc Ninh đi châu Âu muốn cân bằng tốc độ và phát thải nên cân nhắc phương án nào?', answerHint: 'Đường sắt liên vận hoặc Sea–Air.', solution: 'Đường sắt liên vận (SMGS/CIM) qua Trung Quốc → Châu Âu hoặc Sea–Air qua trung tâm trung chuyển.' }],
            inlineQuiz: [{ question: 'Đặc điểm cốt lõi của vận tải đa phương thức so với vận tải đơn phương thức là?', options: ['Dùng 1 phương tiện duy nhất', 'Sử dụng từ 2 phương thức trở lên dưới 1 hợp đồng duy nhất của MTO', 'Phải mua 3 bộ vận đơn rời rạc', 'Không dùng được cho hàng container'], correctIdx: 1, explanation: 'Một hợp đồng + Một MTO chịu trách nhiệm toàn trình là bản chất của Multimodal Transport.' }],
            references: [{ title: 'FIATA Modules M04, M05, M06, M08', org: 'FIATA', version: '2025 Framework', url: 'https://fiata.org/' }],
            relatedLabSlug: 'transport-tms-lab',
            xpReward: 40,
          },
        ],
      },
    ],
  },
  {
    slug: 'insurance-dg-security-course',
    termNumber: 2,
    termTitleVi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm',
    termTitleEn: 'Term 2 · Transport Ops, Customs & Insurance',
    domain: 'Insurance',
    titleVi: 'Bảo hiểm Hàng hóa (ICC A/B/C), Hàng Nguy hiểm & An ninh',
    titleEn: 'Cargo Insurance, Dangerous Goods & Security',
    level: 'INTERMEDIATE',
    summaryVi: 'So sánh điều khoản bảo hiểm ICC (A)/(B)/(C), Tổn thất chung, 9 nhóm DG (IMDG/IATA DGR) và an ninh chuỗi cung ứng (ISPS, AEO, C-TPAT).',
    summaryEn: 'ICC cargo clauses, General Average, 9 UN Dangerous Goods classes, and supply chain security (AEO, C-TPAT, ISPS).',
    estimatedHours: 5,
    certTags: ['FIATA FDFF-M10', 'FIATA FDFF-M11', 'FIATA FDFF-M13'],
    accentColor: 'signal',
    orderIndex: 8,
    chapters: [
      {
        code: 'CH-08',
        titleVi: 'Chương 1: Bảo hiểm, Hàng Nguy hiểm & An ninh',
        titleEn: 'Chapter 1: Insurance, DG & Security',
        descriptionVi: 'Quản trị rủi ro tài chính, an toàn cháy nổ và an ninh thương mại.',
        lessons: [
          {
            slug: 'cargo-insurance-icc-claims',
            titleVi: 'Bảo hiểm Hàng hóa ICC (A/B/C), Tổn thất chung & Khiếu nại',
            titleEn: 'Cargo Insurance ICC Clauses & Claims Handling',
            blueprintCode: 'FDFF-M10',
            estimatedMinutes: 20,
            objectives: [
              'Phân biệt phạm vi bảo hiểm ICC (A) > (B) > (C) và các trường hợp loại trừ chung.',
              'Hiểu nguyên tắc đóng góp Tổn thất chung (General Average).',
              'Nắm quy trình thông báo tổn thất và bảo lưu quyền khiếu nại hãng tàu.',
            ],
            foundationVi:
              'Trách nhiệm bồi thường của hãng tàu theo công ước quốc tế bị giới hạn rất thấp (ví dụ Hague-Visby: 2 SDR/kg hoặc 666.67 SDR/kiện). Vì vậy chủ hàng bắt buộc mua bảo hiểm hàng hóa (Cargo Insurance) với giá trị phổ biến 110% CIF.',
            internationalStdVi:
              'Bộ điều khoản Institute Cargo Clauses (2009): ICC (A) – bảo hiểm mọi rủi ro trừ loại trừ; ICC (B) – bổ sung thêm rủi ro động đất, sét đánh, nước cuốn khỏi boong, nước biển tràn vào hầm; ICC (C) – mức tối thiểu (cháy nổ, đắm tàu, mắc cạn, đâm va, đóng góp tổn thất chung).',
            vietnamPracticeVi:
              'Khi phát hiện container rách, ướt hoặc mất hàng lúc mở seal tại kho, doanh nghiệp phải chụp ảnh ngay, ghi chú "EIR/POD with reservation", lập biên bản giám định (Survey Report) và gửi Notice of Claim cho hãng vận chuyển/bảo hiểm ngay lập tức.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Tổn thất chung (General Average): Khi thuyền trưởng chủ động hy sinh một phần hàng hóa/chi phí để cứu cả con tàu và toàn bộ lô hàng còn lại, TẤT CẢ chủ hàng an toàn đều phải đóng góp tỷ lệ thuận!',
            examples: [{ title: 'Giới hạn bồi thường vs Bảo hiểm 110% CIF', detail: 'Lô máy móc $100,000 nặng 1,000 kg bị rơi hỏng hoàn toàn: không có bảo hiểm chỉ đòi hãng tàu tối đa ~$2,700 (2 SDR/kg)!', metric: 'Bảo vệ 110% CIF' }],
            workflowSteps: [
              { step: 1, title: 'Chọn điều khoản ICC phù hợp', detail: 'Hàng giá trị cao/dễ vỡ → ICC (A); hàng xá/nông sản cơ bản → ICC (C) hoặc (B).' },
              { step: 2, title: 'Phát hiện sự cố & Lưu bằng chứng', detail: 'Chụp seal, bao bì, lập ghi chú trên biên bản giao nhận.' },
              { step: 3, title: 'Gửi Notice of Claim & Giám định', detail: 'Mời giám định viên độc lập và hoàn thiện hồ sơ bồi thường.' },
            ],
            terminology: [
              { en: 'General Average (GA)', vi: 'Tổn thất chung', desc: 'Hy sinh tự nguyện, hợp lý nhằm cứu tàu và hàng khỏi hiểm họa chung.' },
              { en: 'ICC (A) – All Risks', vi: 'Bảo hiểm mọi rủi ro', desc: 'Phạm vi rộng nhất (mặc định của CIP Incoterms® 2020).' },
            ],
            diagramConfig: { type: 'INCOTERMS_MATRIX', title: 'So sánh Phạm vi Bảo hiểm ICC (A) – (B) – (C)', caption: 'ICC (A) bao gồm rủi ro mất cắp, ướt mưa, rách vỡ thông thường mà ICC (C) không bảo vệ.' },
            mindmap: { root: 'Bảo hiểm VT', branches: [{ label: 'Điều khoản', children: ['ICC (A)', 'ICC (B)', 'ICC (C)'] }, { label: 'Rủi ro đặc thù', children: ['General Average', 'Giới hạn 2 SDR/kg'] }] },
            exercises: [{ prompt: 'Hàng điện tử đắt tiền gửi theo CIP nên mua điều khoản bảo hiểm nào?', answerHint: 'Incoterms® 2020 quy định mặc định cho CIP.', solution: 'ICC (A) với số tiền bảo hiểm tối thiểu 110% trị giá hợp đồng.' }],
            inlineQuiz: [{ question: 'Tổn thất chung (General Average) có được bảo vệ trong điều khoản ICC (C) không?', options: ['Có', 'Không', 'Chỉ với hàng lạnh', 'Chỉ với đường hàng không'], correctIdx: 0, explanation: 'Đóng góp tổn thất chung và chi phí cứu hộ đều nằm trong phạm vi của cả ICC (A), (B) và (C).' }],
            references: [{ title: 'Institute Cargo Clauses (A/B/C) 2009', org: 'Lloyd’s Market Association / IUA', version: '2009', url: 'https://fiata.org/' }],
            relatedLabSlug: 'enterprise-3pl-capstone-lab',
            xpReward: 40,
          },
          {
            slug: 'dangerous-goods-safety-security',
            titleVi: 'Hàng hóa Nguy hiểm (IMDG / IATA DGR) & An ninh Chuỗi cung ứng',
            titleEn: 'Dangerous Goods & Supply Chain Security',
            blueprintCode: 'FDFF-M11 · FDFF-M13',
            estimatedMinutes: 20,
            objectives: [
              'Nhận diện 9 nhóm hàng nguy hiểm của Liên Hợp Quốc (đặc biệt Class 3, Class 8, Class 9 Pin Lithium).',
              'Nắm vai trò chứng từ MSDS/SDS, DGD và chương trình an ninh AEO / C-TPAT / ISPS.',
            ],
            foundationVi:
              'Hàng hóa nguy hiểm (Dangerous Goods – DG) có thể gây cháy nổ, ăn mòn, nhiễm độc hoặc nguy hại môi trường nếu không được phân loại, đóng gói, dán nhãn và cách ly (segregation) đúng chuẩn.',
            internationalStdVi:
              'Đường biển tuân thủ IMDG Code (IMO); Đường hàng không tuân thủ IATA DGR / ICAO Technical Instructions; Đường bộ châu Âu tuân thủ ADR. 9 nhóm DG gồm: Class 1 (Chất nổ), 2 (Khí), 3 (Chất lỏng dễ cháy), 4 (Chất rắn dễ cháy), 5 (Oxy hóa), 6 (Độc hại), 7 (Phóng xạ), 8 (Ăn mòn), 9 (Hỗn hợp – bao gồm Pin Lithium UN3480/UN3090).',
            vietnamPracticeVi:
              'Forwarder tại Việt Nam khi nhận hàng hóa chất/sơn/pin phải yêu cầu khách cung cấp MSDS (16 mục) trước khi gửi Booking. Khai sai/giấu hàng DG (Misdeclaration) có thể bị hãng tàu phạt từ $10,000–$30,000/container và chịu trách nhiệm pháp lý nghiêm trọng.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Chương trình AEO (Authorized Economic Operator – Doanh nghiệp ưu tiên Hải quan) và C-TPAT (Mỹ) giúp doanh nghiệp tuân thủ được ưu tiên miễn/giảm kiểm hóa và thông quan nhanh.',
            examples: [{ title: 'Pin Lithium-ion (UN3480)', detail: 'Thuộc Class 9, yêu cầu chứng nhận thử nghiệm UN 38.3 và cấm vận chuyển trên tàu bay chở khách khi đóng rời theo quy định IATA DGR.', metric: 'Class 9 · UN3480' }],
            workflowSteps: [
              { step: 1, title: 'Thu thập MSDS/SDS (16 mục)', detail: 'Đọc Mục 14 (Transport Information) để lấy UN Number, Class, Packing Group.' },
              { step: 2, title: 'Kiểm tra bao bì UN & Nhãn cảnh báo', detail: 'Đảm bảo đúng quy chuẩn IMDG/DGR.' },
              { step: 3, title: 'Lập DGD & Xin phê duyệt hãng tàu/bay', detail: 'Chỉ hạ hàng khi có xác nhận DG Approval.' },
            ],
            terminology: [
              { en: 'MSDS / SDS', vi: 'Bảng chỉ dẫn an toàn hóa chất', desc: 'Tài liệu 16 mục nêu đặc tính lý hóa và quy định vận chuyển an toàn (Mục 14).' },
              { en: 'AEO / C-TPAT', vi: 'An ninh chuỗi cung ứng ưu tiên', desc: 'Chương trình đối tác tin cậy giúp rút ngắn thời gian thông quan.' },
            ],
            diagramConfig: { type: 'CUSTOMS_LANES', title: '9 Nhóm Hàng Nguy Hiểm LHQ & Kiểm soát An ninh', caption: 'Sàng lọc MSDS → Packing Group → DGD → DG Approval.' },
            mindmap: { root: 'DG & Security', branches: [{ label: '9 UN Classes', children: ['C1–C3: Nổ/Khí/Lỏng cháy', 'C4–C6: Rắn/Oxy hóa/Độc', 'C7–C9: Phóng xạ/Ăn mòn/Lithium'] }, { label: 'An ninh', children: ['ISPS Code', 'AEO (VN)', 'C-TPAT (US)'] }] },
            exercises: [{ prompt: 'Mục nào trong tài liệu MSDS cho biết UN Number và Hazard Class của hàng hóa?', answerHint: 'Gần cuối bảng 16 mục.', solution: 'Mục 14 – Transport Information.' }],
            inlineQuiz: [{ question: 'Pin Lithium-ion được phân loại vào nhóm hàng nguy hiểm nào?', options: ['Class 3', 'Class 6', 'Class 8', 'Class 9'], correctIdx: 3, explanation: 'Pin Lithium (UN3480, UN3481, UN3090, UN3091) thuộc Class 9 – Miscellaneous Dangerous Goods.' }],
            references: [{ title: 'IMO IMDG Code & IATA DGR', org: 'IMO / IATA', version: 'Official Standards', url: 'https://www.imo.org/' }],
            relatedLabSlug: 'air-freight-ops-lab',
            xpReward: 45,
          },
        ],
      },
    ],
  },

  // ============ TERM 3: QUẢN TRỊ KHO, THU MUA, SCM & SỐ HÓA ============
  {
    slug: 'warehouse-wms-course',
    termNumber: 3,
    termTitleVi: 'Kỳ 3 · Kho bãi (WMS), Hoạch định SCM & Logistics Số',
    termTitleEn: 'Term 3 · WMS, SCM Planning & Digital ESG',
    domain: 'Warehouse',
    titleVi: 'Quản trị Kho hàng (WMS, FIFO/FEFO, ABC, 5S & KPI)',
    titleEn: 'Warehouse Management, Inventory Control & WMS',
    level: 'INTERMEDIATE',
    summaryVi: 'Thiết kế mặt bằng kho, quy trình Inbound–Outbound, chiến lược FIFO/FEFO/LIFO, phân tích ABC, Cycle Count và triển khai hệ thống WMS.',
    summaryEn: 'Layout optimization, receiving-to-dispatch operations, FIFO/FEFO, ABC slotting, cycle count KPIs, and WMS.',
    estimatedHours: 6,
    certTags: ['FIATA FDFF-M12', 'ASCM CLTD-04'],
    accentColor: 'teal',
    orderIndex: 9,
    chapters: [
      {
        code: 'CH-09',
        titleVi: 'Chương 1: Vận hành Kho chuẩn WMS',
        titleEn: 'Chapter 1: WMS Warehouse Operations',
        descriptionVi: 'Tối ưu quãng đường di chuyển, độ chính xác tồn kho IRA và xuất hàng FEFO.',
        lessons: [
          {
            slug: 'warehouse-wms-fifo-fefo',
            titleVi: 'Vận hành Kho WMS, FIFO/FEFO, ABC & Kiểm kê Cycle Count',
            titleEn: 'WMS Flows, FIFO/FEFO, ABC & Cycle Counting',
            blueprintCode: 'FDFF-M12 · CLTD-04',
            estimatedMinutes: 25,
            objectives: [
              'Làm chủ 6 công đoạn chuẩn: Receiving → Put-away → Storage → Picking → Packing → Dispatch.',
              'Phân biệt chính xác FIFO, FEFO và LIFO khi thiết lập thuật toán xuất kho.',
              'Áp dụng phân tích ABC (80/20) trong bố trí kệ và lịch kiểm kê luân phiên Cycle Count.',
            ],
            foundationVi:
              'Kho hàng hiện đại không còn là nơi "cất giữ thụ động" mà là trung tâm gia tăng giá trị (VAS), cross-docking và quyết định tốc độ hoàn tất đơn hàng (Order Fulfillment). Quãng đường di chuyển khi Picking chiếm tới 50–60% thời gian nhân công trong kho!',
            internationalStdVi:
              'Phân tích ABC (Pareto): Nhóm A (~20% SKU nhưng chiếm ~80% doanh thu/tần suất xuất) bố trí sát khu vực xuất hàng (Golden Zone) và kiểm kê Cycle Count thường xuyên (tuần/tháng). Nhóm B (~30% SKU) kiểm quý. Nhóm C (~50% SKU) đặt sâu bên trong và kiểm nửa năm/năm.',
            vietnamPracticeVi:
              'Các trung tâm fulfillment TMĐT và kho lạnh thực phẩm/dược phẩm (GDP) tại Việt Nam bắt buộc áp dụng hệ thống WMS có mã vạch/RF Scanner, khóa logic xuất theo FEFO và kiểm soát 5S/Kaizen để đạt KPI Inventory Record Accuracy (IRA) ≥ 99% và Order Accuracy ≥ 99.5%.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Phân biệt nhanh: FIFO (First In, First Out) dựa trên NGÀY NHẬP; FEFO (First Expired, First Out) dựa trên HẠN SỬ DỤNG — thực phẩm/dược/mỹ phẩm luôn ưu tiên FEFO!',
            examples: [{ title: 'Giảm 35% quãng đường Picking', detail: 'Chỉ cần dời 15 SKU nhóm A về dãy kệ gần cửa xuất nhất, năng suất soạn hàng tăng 28%.', metric: '+28% năng suất' }],
            workflowSteps: [
              { step: 1, title: 'Receiving & Đối chiếu ASN', detail: 'Kiểm đếm số lượng, kiểm tra chất lượng, lập báo cáo OS&D nếu thiếu/hỏng.' },
              { step: 2, title: 'Put-away theo ABC & Nhiệt độ', detail: 'Quét barcode SKU và barcode Bin để đồng bộ WMS tức thời.' },
              { step: 3, title: 'Picking (Batch / Zone / Wave) & FEFO', detail: 'Soạn hàng đúng Lot hết hạn sớm nhất.' },
              { step: 4, title: 'Packing, Dispatch & Cycle Count', detail: 'Đối chiếu phiếu giao hàng, giữ IRA ≥99%.' },
            ],
            terminology: [
              { en: 'FEFO (First Expired, First Out)', vi: 'Hết hạn trước xuất trước', desc: 'Nguyên tắc xuất kho bắt buộc cho hàng có hạn sử dụng (thực phẩm, dược, hóa mỹ phẩm).' },
              { en: 'IRA (Inventory Record Accuracy)', vi: 'Độ chính xác tồn kho hệ thống', desc: 'Tỷ lệ phần trăm vị trí/SKU có số liệu WMS khớp tuyệt đối với kiểm đếm thực tế.' },
              { en: 'Cross-docking', vi: 'Phân phối xuyên kho', desc: 'Hàng nhập từ xe đầu vào chuyển thẳng sang xe xuất mà không lưu kệ.' },
            ],
            diagramConfig: { type: 'WAREHOUSE_FLOW', title: 'Sơ đồ Luồng Kho & Phân vùng ABC / Cold Zone', caption: 'Receiving → Put-away (Fast/Cold/Slow) → FEFO Picking → Dispatch.' },
            mindmap: { root: 'Quản trị Kho WMS', branches: [{ label: 'Quy tắc xuất', children: ['FIFO', 'FEFO (HSD)', 'LIFO'] }, { label: 'KPI cốt lõi', children: ['IRA ≥99%', 'Dock-to-Stock', 'Order Accuracy'] }] },
            exercises: [{ prompt: 'Trong kho có 2 lô cùng SKU: Lô 1 nhập tháng 1 (HSD tháng 12) và Lô 2 nhập tháng 2 (HSD tháng 8). Xuất lô nào theo FEFO?', answerHint: 'Dựa vào HSD sớm hơn.', solution: 'Xuất Lô 2 trước (HSD tháng 8 sớm hơn tháng 12).' }],
            inlineQuiz: [{ question: 'Công đoạn nào thường chiếm tỷ trọng thời gian lớn nhất trong chi phí nhân công kho?', options: ['Receiving', 'Order Picking', 'Put-away', 'Dispatch'], correctIdx: 1, explanation: 'Di chuyển và soạn hàng (Order Picking) thường chiếm 50–60% tổng thời gian lao động kho.' }],
            references: [{ title: 'ASCM CLTD – Warehousing & Order Fulfillment', org: 'ASCM', version: 'Official 9-Module Structure', url: 'https://www.ascm.org/learning-development/certifications-credentials/cltd/' }],
            relatedLabSlug: 'warehouse-wms-lab',
            relatedCaseSlug: 'wh-inventory-variance-fefo',
            xpReward: 50,
          },
        ],
      },
    ],
  },
  {
    slug: 'scm-planning-procurement-esg-course',
    termNumber: 3,
    termTitleVi: 'Kỳ 3 · Kho bãi (WMS), Hoạch định SCM & Logistics Số',
    termTitleEn: 'Term 3 · WMS, SCM Planning & Digital ESG',
    domain: 'Supply Chain',
    titleVi: 'Hoạch định SCM (EOQ/ROP/MRP), Thu mua (TCO), TMS & ESG Số hóa',
    titleEn: 'SCM Planning, Procurement, TMS & Digital Green Logistics',
    level: 'ADVANCED',
    summaryVi: 'Tổng hợp năng lực quản trị chuỗi cung ứng nâng cao: tối ưu tồn kho EOQ/Safety Stock/MRP, chiến lược thu mua TCO, KPI vận tải OTIF, EDI/eFBL và đo lường carbon ISO 14083.',
    summaryEn: 'Inventory optimization (EOQ/SS/ROP/MRP), strategic sourcing (TCO), TMS OTIF KPIs, eFBL digitalization, and green logistics.',
    estimatedHours: 8,
    certTags: ['FIATA FHDSCM', 'FIATA FDFF-M14/M15', 'ASCM CSCP/CPIM'],
    accentColor: 'navy',
    orderIndex: 10,
    chapters: [
      {
        code: 'CH-10',
        titleVi: 'Chương 1: Hoạch định Tồn kho, Thu mua & Chuyển đổi số Xanh',
        titleEn: 'Chapter 1: Planning, Sourcing, TMS & Green Digital SCM',
        descriptionVi: 'Hoàn chỉnh năng lực quản lý cấp cao hướng tới FIATA Higher Diploma & ASCM.',
        lessons: [
          {
            slug: 'demand-planning-eoq-mrp',
            titleVi: 'Hoạch định Nhu cầu, EOQ, Safety Stock, ROP & Nổ định mức MRP',
            titleEn: 'Demand Planning, EOQ, Safety Stock, ROP & MRP',
            blueprintCode: 'FHD-M03 · CPIM-04/06',
            estimatedMinutes: 25,
            objectives: [
              'Tính và diễn giải ý nghĩa điểm cân bằng chi phí EOQ.',
              'Tính đúng Safety Stock & Reorder Point khi nhu cầu và Lead Time biến động.',
              'Thực hiện phép tính Nhu cầu ròng (Net Requirement) trong bảng MRP.',
            ],
            foundationVi:
              'Mục tiêu tối thượng của hoạch định tồn kho là tránh đồng thời 2 cực đoan: Stockout (hết hàng gây mất doanh thu/dừng dây chuyền) và Overstock (đọng vốn lưu động, tăng chi phí lưu kho và rủi ro lỗi thời).',
            internationalStdVi:
              'Công thức chuẩn ASCM/CPIM: EOQ = √[(2·D·S)/H]; Safety Stock (khi nhu cầu biến động) = Z × σ_d × √L; ROP = (d × L) + SS; MRP Net Requirement = Gross Requirement − On-hand Inventory − Scheduled Receipts.',
            vietnamPracticeVi:
              'Trong doanh nghiệp sản xuất tại Việt Nam, việc kéo dài Lead Time hàng nhập khẩu từ Trung Quốc/châu Âu mùa cao điểm khiến công tác hoạch định S&OP và cập nhật lại Safety Stock hàng quý là bắt buộc để giữ chuỗi sản xuất ổn định.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi:
              'Hiệu ứng cái roi da (Bullwhip Effect): Một biến động nhỏ 5% nhu cầu ở khâu bán lẻ có thể khuếch đại thành 40% ở nhà máy nếu thiếu chia sẻ dữ liệu bán hàng thực (POS) và cộng tác CPFR.',
            examples: [{ title: 'Tối ưu EOQ', detail: 'D=10,000, S=$50, H=$4 ⇒ EOQ = 500 đơn vị (20 lần đặt/năm, chi phí đặt = chi phí giữ = $1,000).', metric: 'EOQ = 500 đv' }],
            workflowSteps: [
              { step: 1, title: 'Dự báo nhu cầu & Họp S&OP', detail: 'Đo lường sai số dự báo (MAPE, MAD).' },
              { step: 2, title: 'Tính EOQ & Safety Stock', detail: 'Dựa trên mục tiêu mức phục vụ (Service Level 95% → Z=1.65).' },
              { step: 3, title: 'Chạy MRP & Phát hành PO', detail: 'Trừ tồn kho khả dụng và đơn hàng đang về để ra lượng đặt ròng.' },
            ],
            terminology: [
              { en: 'EOQ (Economic Order Quantity)', vi: 'Lượng đặt hàng kinh tế', desc: 'Cỡ lô đặt tối ưu tối thiểu hóa tổng chi phí đặt hàng + lưu kho.' },
              { en: 'Reorder Point (ROP)', vi: 'Điểm đặt hàng lại', desc: 'Mức tồn kho kích hoạt phát hành đơn đặt hàng mới.' },
              { en: 'Bullwhip Effect', vi: 'Hiệu ứng cái roi da', desc: 'Sự khuếch đại biến động đơn hàng ngược dòng chuỗi cung ứng.' },
            ],
            diagramConfig: { type: 'EOQ_CURVE', title: 'Biểu đồ Điểm Cân bằng Chi phí EOQ', caption: 'Tại điểm EOQ, chi phí đặt hàng năm bằng đúng chi phí lưu kho năm.' },
            mindmap: { root: 'SCM Planning', branches: [{ label: 'Inventory', children: ['EOQ', 'Safety Stock', 'ROP'] }, { label: 'Manufacturing', children: ['S&OP', 'MPS', 'MRP'] }] },
            exercises: [{ prompt: 'Gross Req = 600, On Hand = 200, Scheduled Receipt = 150. Net Requirement là?', answerHint: '600 − 200 − 150.', solution: '250 đơn vị.' }],
            inlineQuiz: [{ question: 'Tại đúng mức lượng đặt hàng tối ưu EOQ, mối quan hệ giữa chi phí đặt hàng năm và chi phí lưu kho năm là?', options: ['Đặt hàng gấp đôi lưu kho', 'Hai chi phí bằng nhau', 'Lưu kho bằng 0', 'Không liên quan'], correctIdx: 1, explanation: 'Điểm cực tiểu của hàm tổng chi phí EOQ xảy ra đúng tại giao điểm Ordering Cost = Holding Cost.' }],
            references: [{ title: 'ASCM CPIM & CSCP Body of Knowledge', org: 'ASCM', version: 'Official Standard', url: 'https://www.ascm.org/' }],
            relatedLabSlug: 'scm-planning-lab',
            relatedCaseSlug: 'sc-demand-spike-shortage',
            xpReward: 55,
          },
          {
            slug: 'procurement-sourcing-tco',
            titleVi: 'Thu mua Chiến lược, RFI/RFQ/RFP & Total Cost of Ownership (TCO)',
            titleEn: 'Strategic Sourcing, RFQ/RFP & TCO',
            blueprintCode: 'FHD-M04 · CSCP-M3',
            estimatedMinutes: 20,
            objectives: [
              'Phân biệt đúng tình huống sử dụng RFI, RFQ và RFP.',
              'Đánh giá nhà cung cấp dựa trên TCO (Tổng chi phí sở hữu) thay vì chỉ nhìn đơn giá mua.',
            ],
            foundationVi:
              'Thu mua chuyên nghiệp (Procurement) đi xa hơn việc "mua rẻ nhất" (Purchasing): mục tiêu là tối ưu Total Cost of Ownership (TCO = Giá mua + Vận tải/Thuế/Bảo hiểm + Chi phí chất lượng/lỗi + Chi phí lưu kho + Rủi ro gián đoạn).',
            internationalStdVi:
              'Quy trình Strategic Sourcing: RFI (thu thập thông tin năng lực) → RFP (đề xuất giải pháp kỹ thuật/dịch vụ phức tạp) → RFQ (báo giá chi tiết cho hàng đã rõ quy cách). Áp dụng ma trận Kraljic để phân loại mặt hàng Chiến lược, Đòn bẩy, Điểm nghẽn và Thông thường.',
            vietnamPracticeVi:
              'Doanh nghiệp sản xuất tại Việt Nam hiện áp dụng chiến lược China+1 / Dual Sourcing nhằm giảm phụ thuộc đơn nguồn và tận dụng quy tắc xuất xứ nội khối FTA (EVFTA, CPTPP, RCEP).',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi: 'Đừng bao giờ đánh giá nhà cung cấp 100% theo giá: một nhà cung cấp rẻ hơn 3% nhưng trễ giao hàng 2 tuần có thể phá hủy cả hợp đồng xuất khẩu.',
            examples: [{ title: 'So sánh TCO 2 nhà cung cấp', detail: 'NCC A giá $10 nhưng lỗi 5% & cước cao → TCO $11.40; NCC B giá $10.50 gần nhà máy → TCO $10.80 (rẻ hơn thật sự!).', metric: 'TCO thắng đơn giá' }],
            workflowSteps: [
              { step: 1, title: 'Tiếp nhận PR & Phân tích chi tiêu', detail: 'Xác nhận ngân sách và quy cách kỹ thuật.' },
              { step: 2, title: 'Gửi RFI/RFP/RFQ & Chấm điểm NCC', detail: 'Chấm trọng số Giá, Chất lượng, Lead Time, Tài chính.' },
              { step: 3, title: 'Đàm phán, ký Hợp đồng & Phát hành PO', detail: 'Gắn KPI OTD, điều khoản phạt và bảo hành.' },
            ],
            terminology: [
              { en: 'TCO (Total Cost of Ownership)', vi: 'Tổng chi phí sở hữu', desc: 'Tổng mọi chi phí trực tiếp & gián tiếp phát sinh từ lúc mua đến khi sử dụng/thải bỏ.' },
              { en: 'RFI / RFQ / RFP', vi: 'Yêu cầu thông tin / báo giá / đề xuất', desc: 'Bộ công cụ mời thầu và sàng lọc nhà cung cấp chuyên nghiệp.' },
            ],
            diagramConfig: { type: 'EOQ_CURVE', title: 'Cấu trúc Total Cost of Ownership (TCO)', caption: 'Đơn giá mua thường chỉ là phần nổi của tảng băng chi phí chuỗi cung ứng.' },
            mindmap: { root: 'Procurement', branches: [{ label: 'Sourcing Tools', children: ['RFI', 'RFQ', 'RFP'] }, { label: 'Evaluation', children: ['TCO', 'Kraljic Matrix', 'SRM'] }] },
            exercises: [{ prompt: 'Cần chọn đơn vị thiết kế & vận hành hệ thống WMS toàn diện trong 3 năm: gửi RFI, RFQ hay RFP?', answerHint: 'Dịch vụ phức tạp cần giải pháp kỹ thuật.', solution: 'Gửi RFP (Request for Proposal).' }],
            inlineQuiz: [{ question: 'Doanh nghiệp đã có bản vẽ kỹ thuật chi tiết và chỉ cần so sánh giá từ 3 nhà cung cấp đủ điều kiện nên gửi văn bản nào?', options: ['RFI', 'RFQ', 'RFP', 'PO'], correctIdx: 1, explanation: 'RFQ (Request for Quotation) dùng khi quy cách đã chuẩn hóa rõ ràng.' }],
            references: [{ title: 'FIATA Higher Diploma – Global Purchasing Management', org: 'FIATA', version: 'Official Standard', url: 'https://fiata.org/' }],
            relatedLabSlug: 'scm-planning-lab',
            xpReward: 40,
          },
          {
            slug: 'transport-tms-multimodal-otif',
            titleVi: 'Quản trị Vận tải (TMS), Tối ưu Tuyến & Đo lường KPI OTIF',
            titleEn: 'TMS Fleet Dispatch, Route Optimization & OTIF',
            blueprintCode: 'CLTD-03/06',
            estimatedMinutes: 20,
            objectives: [
              'Tính đúng chỉ số OTIF (On-Time In-Full) và Perfect Order Rate.',
              'Hiểu cách tối ưu tải trọng (Load Factor) & chi phí mỗi km/tấn-km bằng TMS.',
            ],
            foundationVi:
              'Vận tải thường chiếm 40–60% tổng chi phí logistics doanh nghiệp. Hệ thống TMS (Transportation Management System) hỗ trợ điều phối xe, gom đơn (consolidation), tối ưu tuyến đường (Milk Run / VRP), theo dõi GPS và đối soát cước tự động.',
            internationalStdVi:
              'Chỉ số chuẩn ASCM CLTD: OTIF = (Số đơn hàng vừa giao ĐÚNG GIỜ vừa ĐỦ SỐ LƯỢNG & đạt chất lượng / Tổng số đơn) × 100%.',
            vietnamPracticeVi:
              'Tại các đô thị lớn Việt Nam (TP.HCM, Hà Nội), điều phối xe nội thành phải lồng ghép khung giờ cấm tải, giới hạn trọng tải cầu đường và SLA slot nhận hàng siêu thị.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi: 'Giảm tỷ lệ chạy rỗng chiều về (Empty Backhaul) từ 40% xuống 20% có thể cải thiện trực tiếp biên lợi nhuận vận tải gấp nhiều lần.',
            examples: [{ title: 'Tính OTIF thực tế', detail: '20 đơn hàng: 19 đúng giờ, 18 đủ lượng, nhưng 16 đơn đạt ĐỒNG THỜI cả 2 ⇒ OTIF = 80% (không phải 92.5%!).', metric: 'OTIF = 80%' }],
            workflowSteps: [
              { step: 1, title: 'Nhận đơn DO & Ràng buộc SLA', detail: 'Tổng hợp trọng lượng, CBM, giờ nhận hàng.' },
              { step: 2, title: 'Ghép xe & Lập tuyến (VRP)', detail: 'Ưu tiên lấp đầy 85–95% tải trọng/CBM.' },
              { step: 3, title: 'Tracking ePOD & Chấm OTIF', detail: 'Đối chiếu thực tế và xử lý sự cố kịp thời.' },
            ],
            terminology: [
              { en: 'OTIF (On-Time In-Full)', vi: 'Đúng giờ & Đủ số lượng', desc: 'KPI giao hàng vàng trong quản trị chuỗi cung ứng.' },
              { en: 'ePOD', vi: 'Biên bản giao hàng điện tử', desc: 'Bằng chứng xác nhận đã giao hàng qua ứng dụng di động.' },
            ],
            diagramConfig: { type: 'WAREHOUSE_FLOW', title: 'Chu trình Điều phối TMS & Giám sát OTIF', caption: 'Order → Fleet Assignment → Route → Tracking → ePOD → Settlement.' },
            mindmap: { root: 'TMS', branches: [{ label: 'Tối ưu', children: ['Load Factor', 'Milk Run', 'Backhaul'] }, { label: 'KPI', children: ['OTIF', 'Cost/km', 'Perfect Order'] }] },
            exercises: [{ prompt: '10 đơn hàng, 1 đơn giao trễ nhưng đủ hàng, 1 đơn giao đúng giờ nhưng thiếu 2 thùng. Tính OTIF.', answerHint: 'Chỉ đếm đơn đạt cả hai tiêu chí.', solution: '8 / 10 = 80%.' }],
            inlineQuiz: [{ question: 'OTIF phản ánh điều gì?', options: ['Chỉ tỷ lệ giao đúng giờ', 'Tỷ lệ đơn hàng đạt ĐỒNG THỜI đúng giờ và đủ số lượng', 'Tổng số km xe chạy', 'Tỷ lệ tồn kho an toàn'], correctIdx: 1, explanation: 'OTIF đo lường đồng thời On-Time VÀ In-Full.' }],
            references: [{ title: 'ASCM CLTD – Transport Operations', org: 'ASCM', version: 'Official Standard', url: 'https://www.ascm.org/' }],
            relatedLabSlug: 'transport-tms-lab',
            relatedCaseSlug: 'tr-late-delivery-capacity',
            xpReward: 40,
          },
          {
            slug: 'digital-green-logistics-esg',
            titleVi: 'Logistics Số (EDI, eFBL, e-AWB) & Phát triển Bền vững (ISO 14083)',
            titleEn: 'Digital Operations (eFBL/EDI) & Green Logistics (ESG)',
            blueprintCode: 'FDFF-M14 · FDFF-M15',
            estimatedMinutes: 20,
            objectives: [
              'Hiểu lợi ích của chứng từ số hóa eFBL, e-AWB, EDI/API so với chứng từ giấy.',
              'Nắm cơ chế tính toán phát thải khí nhà kính Scope 3 theo chuẩn ISO 14083 và xu hướng Logistics xanh.',
            ],
            foundationVi:
              'Hai động lực lớn nhất định hình ngành logistics thập kỷ tới là Số hóa (Digitalization) và Bền vững (Decarbonization/ESG). Các hãng tàu, hãng bay và tập đoàn xuất khẩu đang yêu cầu đối tác Forwarder báo cáo lượng phát thải CO2e cho từng lô hàng.',
            internationalStdVi:
              'FIATA phát hành chuẩn **eFBL** (Electronic FIATA Bill of Lading) giúp trao đổi vận đơn điện tử chống giả mạo qua API; IATA thúc đẩy **e-AWB**. Về môi trường: **ISO 14083** chuẩn hóa phương pháp đo lường phát thải vận tải toàn cầu, đồng hành cùng chiến lược IMO Net-Zero GHG và cơ chế CBAM của EU.',
            vietnamPracticeVi:
              'Tại Việt Nam, cảng biển và hải quan đang đẩy mạnh nền tảng cảng số (ePort, eDO, eEIR), thanh toán không tiền mặt và hóa đơn điện tử. Doanh nghiệp xuất khẩu sang EU bắt đầu chuẩn bị dữ liệu phát thải carbon (Scope 3) theo yêu cầu đối tác.',
            vietnamUpdatedDate: '2025-03-01',
            extendedInsightVi: 'Tối ưu chuyển dịch phương thức (Modal Shift) từ đường bộ/hàng không sang đường sắt/sà lan/đường biển có thể cắt giảm 60–90% cường độ phát thải CO2e mỗi tấn-km.',
            examples: [{ title: 'Lợi ích eFBL / e-AWB', detail: 'Rút ngắn thời gian trao đổi chứng từ từ 3–5 ngày chuyển phát nhanh xuống vài giây, giảm lỗi nhập liệu lại.', metric: '-90% thời gian Docs' }],
            workflowSteps: [
              { step: 1, title: 'Kết nối dữ liệu EDI/API', detail: 'Đồng bộ giữa ERP – WMS – TMS – FMS – ePort.' },
              { step: 2, title: 'Số hóa chứng từ gốc', detail: 'Triển khai eFBL, e-AWB, eDO.' },
              { step: 3, title: 'Đo lường & Giảm phát thải', detail: 'Áp dụng công thức ISO 14083 (Tấn-km × Hệ số phát thải).' },
            ],
            terminology: [
              { en: 'eFBL', vi: 'Vận đơn đa phương thức điện tử FIATA', desc: 'Phiên bản số hóa có mã xác thực bảo mật thay thế FBL giấy.' },
              { en: 'EDI (Electronic Data Interchange)', vi: 'Trao đổi dữ liệu điện tử', desc: 'Chuẩn truyền dữ liệu máy-tới-máy (như booking, SI, tracking) không cần nhập tay.' },
              { en: 'ISO 14083', vi: 'Chuẩn định lượng phát thải vận tải', desc: 'Tiêu chuẩn quốc tế đo lượng khí nhà kính chuỗi vận tải và trung tâm logistics.' },
            ],
            diagramConfig: { type: 'EOQ_CURVE', title: 'Kiến trúc Số hóa & Phát thải Carbon Theo Phương thức', caption: 'So sánh cường độ CO2e (Air > Road > Rail > Sea/Barge) và luồng API/eFBL.' },
            mindmap: { root: 'Digital & ESG', branches: [{ label: 'Số hóa (M14)', children: ['EDI / API', 'eFBL & e-AWB', 'WMS / TMS / FMS'] }, { label: 'Xanh (M15)', children: ['ISO 14083', 'Scope 3', 'Modal Shift'] }] },
            exercises: [{ prompt: 'Chuyển đổi một phần vận tải container TP.HCM – Cái Mép từ xe đầu kéo sang sà lan thủy nội địa giúp cải thiện chỉ số nào?', answerHint: 'Phát thải carbon & tắc nghẽn.', solution: 'Giảm mạnh phát thải CO2e/tấn-km (Scope 3), giảm chi phí và ùn tắc giao thông.' }],
            inlineQuiz: [{ question: 'Tiêu chuẩn quốc tế nào chuyên về định lượng phát thải khí nhà kính trong chuỗi vận tải và logistics?', options: ['ISO 6346', 'ISO 14083', 'UCP 600', 'ICC Pub. 723E'], correctIdx: 1, explanation: 'ISO 14083 (2023) là chuẩn toàn cầu mới nhất cho tính toán phát thải vận tải & logistics.' }],
            references: [{ title: 'FIATA eFBL & Sustainability (Modules 14 & 15)', org: 'FIATA', version: '2025 Framework', url: 'https://fiata.org/' }],
            relatedLabSlug: 'enterprise-3pl-capstone-lab',
            xpReward: 45,
          },
        ],
      },
    ],
  },
];

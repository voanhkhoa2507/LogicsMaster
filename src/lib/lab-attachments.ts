export type AttachmentKind = 'DOCUMENT' | 'SWIFT_MT700' | 'SPREADSHEET';

export interface DossierAttachment {
  id: string;
  filename: string;
  displayTitleVi: string;
  subtitleVi: string;
  kind: AttachmentKind;
  fileSizeLabel: string;
  docRef: string;
  issuedBy: string;
  issuedDate: string;
  stampText?: string;
  parties?: Array<{ role: string; name: string; detail: string }>;
  sections?: Array<{ heading: string; bullets?: string[]; paragraphs?: string[] }>;
  keyValues?: Array<{ label: string; value: string }>;
  swiftFields?: Array<{ tag: string; name: string; value: string }>;
  sheetName?: string;
  tableHeaders?: string[];
  tableRows?: Array<Array<string | number>>;
  footnoteVi?: string;
}

export const DOSSIER_ATTACHMENTS_BY_SLUG: Record<string, DossierAttachment[]> = {
  // ==========================================================
  // LAB 1: LAB-DOC-01 — EXPORT DOCUMENTATION
  // ==========================================================
  'export-documentation-lab': [
    {
      id: 'doc01_sc',
      filename: 'Sales_Contract_MC2027-06.pdf',
      displayTitleVi: 'Hợp đồng Ngoại thương (Sales Contract)',
      subtitleVi: 'Điều khoản hàng hóa, đóng gói, đơn giá Net & Incoterms® 2020',
      kind: 'DOCUMENT',
      fileSizeLabel: '184 KB',
      docRef: 'SC-MC-2027/0618',
      issuedBy: 'Mekong Coffee Export Co., Ltd.',
      issuedDate: '12/06/2027',
      stampText: 'SIGNED COPY',
      parties: [
        {
          role: 'SELLER / EXPORTER',
          name: 'Mekong Coffee Export Co., Ltd.',
          detail: 'Lot B4, Cat Lai Industrial Zone, Thu Duc City, HCMC, Vietnam · Email: export@mekongcoffee.vn',
        },
        {
          role: 'BUYER / APPLICANT',
          name: 'Elbe Roast & Trade GmbH',
          detail: 'Speicherstadt 14, 20457 Hamburg, Germany · Issued via Deutsche Handelsbank AG (L/C)',
        },
      ],
      keyValues: [
        { label: 'Commodity', value: 'Vietnam Robusta Coffee Beans, Grade 2 (Screen 13, max 5% black/broken)' },
        { label: 'HS Reference', value: '0901.11.90 (Coffee, not roasted, not decaffeinated)' },
        { label: 'Quantity & Packaging', value: '300 new Jute Bags · 60.0 kg Net / bag · Empty bag tare: 1.0 kg / bag' },
        { label: 'Unit Price', value: 'USD 4.20 per kg Net Weight' },
        { label: 'Delivery Terms', value: 'CIF Hamburg Port, Germany (Incoterms® 2020 — ICC Pub. 723E)' },
        { label: 'Port of Loading → Discharge', value: 'Cat Lai, Vietnam (VNSGN) → Hamburg, Germany (DEHAM)' },
        { label: 'Payment Terms', value: 'Irrevocable Letter of Credit at sight (UCP 600)' },
        { label: 'Origin Preference', value: 'Vietnam–EU Free Trade Agreement (EVFTA)' },
      ],
      sections: [
        {
          heading: 'Điều khoản trọng yếu về Trọng lượng & Bảo hiểm',
          bullets: [
            'Giá trị thanh toán Commercial Invoice được tính trên cơ sở Net Weight theo đơn giá hợp đồng.',
            'Packing List bắt buộc tách rõ Net Weight và Gross Weight (gồm trọng lượng bao đay).',
            'Theo CIF Incoterms® 2020, Người bán chịu chi phí cước biển chính đến Hamburg và mua bảo hiểm hàng hải tối thiểu điều khoản ICC (C) (trừ khi hợp đồng thỏa thuận cao hơn).',
          ],
        },
      ],
      footnoteVi: 'Tài liệu mô phỏng nghiệp vụ LogiMaster — dùng số liệu trong hợp đồng để lập chứng từ ở Bước 3.',
    },
    {
      id: 'doc01_lc',
      filename: 'LC_MT700_DeutscheBank.pdf',
      displayTitleVi: 'Thư tín dụng (L/C SWIFT MT700)',
      subtitleVi: 'Yêu cầu bắt buộc của Ngân hàng phát hành đối với B/L, CI, P/L & C/O',
      kind: 'SWIFT_MT700',
      fileSizeLabel: '142 KB',
      docRef: 'MT700-DHB-270618-VN',
      issuedBy: 'Deutsche Handelsbank AG, Hamburg (SWIFT: DEHBDEHH)',
      issuedDate: '14/06/2027',
      stampText: 'SWIFT MT700 COPY',
      swiftFields: [
        { tag: '20', name: 'Documentary Credit Number', value: 'DHB-270618-VN' },
        { tag: '40A', name: 'Form of Documentary Credit', value: 'IRREVOCABLE' },
        { tag: '31D', name: 'Date and Place of Expiry', value: '270730 HAMBURG, GERMANY' },
        { tag: '50', name: 'Applicant', value: 'ELBE ROAST & TRADE GMBH, HAMBURG' },
        { tag: '59', name: 'Beneficiary', value: 'MEKONG COFFEE EXPORT CO., LTD., HCMC, VIETNAM' },
        { tag: '44E', name: 'Port of Loading', value: 'CAT LAI PORT, VIETNAM (VNSGN)' },
        { tag: '44F', name: 'Port of Discharge', value: 'HAMBURG PORT, GERMANY (DEHAM)' },
        { tag: '45A', name: 'Description of Goods &/or Services', value: '300 JUTE BAGS VIETNAM ROBUSTA COFFEE BEANS GRADE 2, HS 0901.11.90, 60 KG NET/BAG, AT USD 4.20/KG NET. CIF HAMBURG PORT, GERMANY (INCOTERMS 2020).' },
        {
          tag: '46A',
          name: 'Documents Required',
          value:
            '1. SIGNED COMMERCIAL INVOICE IN 03 ORIGINALS.\n2. FULL SET 3/3 ORIGINAL CLEAN ON-BOARD OCEAN BILL OF LADING MADE OUT "TO ORDER OF DEUTSCHE HANDELSBANK AG", MARKED "FREIGHT PREPAID", NOTIFY APPLICANT.\n3. PACKING LIST SHOWING QUANTITY, NET WEIGHT AND GROSS WEIGHT.\n4. PREFERENTIAL CERTIFICATE OF ORIGIN ISSUED UNDER EVFTA FOR EU IMPORT.\n5. MARINE INSURANCE POLICY COVERING ICC (C) FOR 110% OF CIF VALUE.',
        },
        { tag: '48', name: 'Period for Presentation', value: '21 DAYS AFTER SHIPMENT DATE BUT WITHIN CREDIT VALIDITY.' },
      ],
      footnoteVi: 'Mọi sai khác về ký tự Consignee, điều khoản cước hoặc Incoterms giữa bộ chứng từ và MT700 đều có thể bị ngân hàng bắt lỗi Discrepancy theo UCP 600.',
    },
    {
      id: 'doc01_tally',
      filename: 'Tally_Sheet_MSCU4829105.xlsx',
      displayTitleVi: 'Phiếu Kiểm đếm Đóng hàng (Tally Sheet)',
      subtitleVi: 'Số Container, Seal, Tare weight & chi tiết 3 lô xếp bao đay',
      kind: 'SPREADSHEET',
      fileSizeLabel: '64 KB',
      docRef: 'TLY-CATLAI-9105',
      issuedBy: 'Cat Lai Export Warehouse Tally Team',
      issuedDate: '17/06/2027',
      sheetName: 'Container_Loading_Log',
      tableHeaders: ['Batch', 'Cargo Description', 'Bags (pcs)', 'Net / Bag (kg)', 'Empty Bag Tare (kg)', 'Seal / Status'],
      tableRows: [
        ['Batch A', 'Robusta Grade 2 — Lot R27-01', 100, 60.0, 1.0, 'Stacked Front'],
        ['Batch B', 'Robusta Grade 2 — Lot R27-02', 100, 60.0, 1.0, 'Stacked Center'],
        ['Batch C', 'Robusta Grade 2 — Lot R27-03', 100, 60.0, 1.0, 'Stacked Door / VN882311'],
      ],
      keyValues: [
        { label: 'Container Number', value: 'MSCU4829105' },
        { label: 'Container Size / Type', value: "1 × 20'GP (Dry Cargo)" },
        { label: 'Carrier Seal Number', value: 'VN882311' },
        { label: 'Container Tare Weight (CSC Plate)', value: '2,200 kg' },
      ],
      footnoteVi: 'Ghi chú hiện trường: Tổng số bao và khối lượng tịnh/bì/VGM cần được nhân viên chứng từ tự tính và đối chiếu theo SOLAS Reg. VI/2.',
    },
  ],

  // ==========================================================
  // LAB 2: LAB-QUO-01 — FREIGHT QUOTATION
  // ==========================================================
  'freight-quotation-lab': [
    {
      id: 'quo01_cargo',
      filename: 'Customer_Cargo_List_RFQ.xlsx',
      displayTitleVi: 'Bảng Kê Hàng hóa RFQ (2 Lô A & B)',
      subtitleVi: 'Số kiện, kích thước cm và trọng lượng từng kiện cho Sea LCL & Air',
      kind: 'SPREADSHEET',
      fileSizeLabel: '58 KB',
      docRef: 'RFQ-SGG-2706',
      issuedBy: 'Saigon Garment Co., Ltd. (Purchasing)',
      issuedDate: '16/06/2027',
      sheetName: 'RFQ_Cargo_Detail',
      tableHeaders: ['Lot', 'Mode', 'Route', 'Qty (ctns)', 'L × W × H (cm)', 'GW / ctn (kg)', 'Commodity'],
      tableRows: [
        ['Lô A', 'Sea LCL', 'VNSGN → SGSIN', 120, '60 × 40 × 50', 22.0, 'Export Garments'],
        ['Lô B', 'Air Cargo', 'SGN → NRT', 8, '50 × 40 × 45', 9.0, 'Fabric Sample Set'],
      ],
      footnoteVi: 'Nhớ đổi đơn vị kích thước sang mét (m) khi tính CBM biển và giữ centimet (cm) khi chia hệ số IATA 6,000 cho hàng không.',
    },
    {
      id: 'quo01_lcl',
      filename: 'Consol_LCL_Tariff_SIN.pdf',
      displayTitleVi: 'Biểu cước Consol LCL (VNSGN → SGSIN)',
      subtitleVi: 'Đơn giá cước biển W/M và danh mục Local Charges cảng xuất',
      kind: 'DOCUMENT',
      fileSizeLabel: '112 KB',
      docRef: 'TRF-LCL-SIN-27Q2',
      issuedBy: 'AsiaLink Consolidators VN',
      issuedDate: '15/06/2027',
      stampText: 'TARIFF VALID 7 DAYS',
      keyValues: [
        { label: 'Service', value: 'Weekly Direct Consolidation (LCL)' },
        { label: 'Ocean Freight Rate', value: 'USD 18.00 / RT (W/M basis: 1 CBM = 1,000 kg)' },
        { label: 'Validity', value: '7 days from issue date' },
      ],
      tableHeaders: ['Origin Local Charge Item', 'Billing Basis', 'Amount (USD)'],
      tableRows: [
        ['Terminal Handling Charge (THC)', 'Per Shipment', 55],
        ['CFS Handling & Warehouse', 'Per Shipment', 45],
        ['Bill of Lading (B/L Fee)', 'Per Set', 35],
        ['Forwarder Handling Fee', 'Per Shipment', 30],
      ],
      footnoteVi: 'Tổng Local Charges cộng gộp trên bảng này là USD 165 cho toàn bộ lô LCL.',
    },
    {
      id: 'quo01_air',
      filename: 'Airline_TACT_Rates_NRT.xlsx',
      displayTitleVi: 'Bảng giá Hàng không SGN → NRT',
      subtitleVi: 'Các mốc trọng lượng Normal / +45 kg / +100 kg theo IATA',
      kind: 'SPREADSHEET',
      fileSizeLabel: '49 KB',
      docRef: 'AIR-TACT-NRT-Q2',
      issuedBy: 'Airline Cargo Sales Desk (SGN)',
      issuedDate: '15/06/2027',
      sheetName: 'Air_Rate_Card',
      tableHeaders: ['Weight Break', 'Code', 'Rate (USD / kg CW)', 'Divisor Rule'],
      tableRows: [
        ['Minimum Charge', 'M', 'USD 55.00 / AWB', 'IATA: 6,000 cm³/kg'],
        ['Normal (< 45 kg)', 'N', 'USD 4.90 / kg', 'IATA: 6,000 cm³/kg'],
        ['+45 kg (45 – 99 kg)', 'Q45', 'USD 3.80 / kg', 'IATA: 6,000 cm³/kg'],
        ['+100 kg (100 – 299 kg)', 'Q100', 'USD 3.10 / kg', 'IATA: 6,000 cm³/kg'],
      ],
      footnoteVi: 'Áp dụng quy tắc Chargeable Weight = max(Gross Weight, Volumetric Weight).',
    },
  ],

  // ==========================================================
  // LAB 3: LAB-SEA-01 — OCEAN SHIPPING OPS
  // ==========================================================
  'ocean-shipping-ops-lab': [
    {
      id: 'sea01_sched',
      filename: 'Sailing_Schedule_VNHPH_USLAX.xlsx',
      displayTitleVi: 'Lịch tàu VNHPH → USLAX (3 Hãng tàu)',
      subtitleVi: 'So sánh ETD, ETA, Transit Time và giờ cắt máng Cut-off',
      kind: 'SPREADSHEET',
      fileSizeLabel: '71 KB',
      docRef: 'SCH-TP-2706',
      issuedBy: 'Carrier Operations Desk (Hai Phong)',
      issuedDate: '10/06/2027',
      sheetName: 'TransPacific_Vessels',
      tableHeaders: ['Carrier', 'Vessel Name', 'Service', 'Cut-off (CY/SI/VGM)', 'ETD (VNHPH)', 'ETA (USLAX)', 'T/T'],
      tableRows: [
        ['CMA CGM', 'MV CMA MARCO', 'Direct', '13/06 16:00', '15/06', '04/07', '19 days'],
        ['EVERGREEN', 'MV EVER APEX', 'Direct', '09/06 17:00', '11/06', '01/07', '20 days'],
        ['MSC', 'MV MSC ELENA', 'Transshipment', '18/06 12:00', '20/06', '14/07', '24 days'],
      ],
      footnoteVi: 'Cargo Ready Date của khách hàng Woodcraft VN là ngày 12/06; hạn giao tại Mỹ trước 08/07.',
    },
    {
      id: 'sea01_spec',
      filename: 'Container_Spec_ISO6346.pdf',
      displayTitleVi: 'Thông số Container ISO & Quy chuẩn Cảng',
      subtitleVi: 'Sức chứa thực tế 20GP / 40GP / 40HC, SOLAS & DEM/DET',
      kind: 'DOCUMENT',
      fileSizeLabel: '165 KB',
      docRef: 'REF-ISO-6346',
      issuedBy: 'LogiMaster Technical Reference Desk',
      issuedDate: '01/01/2027',
      stampText: 'TECHNICAL REF',
      tableHeaders: ['Type', 'Internal L×W×H (m)', 'Usable Volume', 'Approx. Tare', 'Max Payload'],
      tableRows: [
        ["20'GP", '5.90 × 2.35 × 2.39', '~28 CBM', '2,200 kg', '28,280 kg'],
        ["40'GP", '12.03 × 2.35 × 2.39', '~58 CBM', '3,600 kg', '26,880 kg'],
        ["40'HC", '12.03 × 2.35 × 2.69', '~68 CBM', '3,750 kg', '26,730 kg'],
        ["40'RF", '11.58 × 2.29 × 2.55', '~60 CBM', '4,480 kg', '29,520 kg'],
      ],
      sections: [
        {
          heading: 'Quy định Bắt buộc & Thuật ngữ Phụ phí',
          bullets: [
            'IMO SOLAS Reg. VI/2: Chủ hàng/Forwarder bắt buộc nộp xác nhận khối lượng container có hàng trước khi tàu xếp hàng ("No VGM, No Load").',
            'Arrival Notice (A/N): Chứng từ hãng tàu gửi trước ETA 3–5 ngày báo bãi nhận, hạn Free Time và phụ phí cảng đích để đổi D/O.',
            'DEM (Demurrage): Phí giữ container quá hạn bên trong bãi cảng. DET (Detention): Phí giữ vỏ container bên ngoài cảng.',
          ],
        },
      ],
    },
    {
      id: 'sea01_tt',
      filename: 'SWIFT_MT103_TT_Payment.pdf',
      displayTitleVi: 'Ủy nhiệm chi T/T 100% (SWIFT MT103)',
      subtitleVi: 'Xác nhận người mua Mỹ đã thanh toán đủ & yêu cầu giải phóng nhanh',
      kind: 'DOCUMENT',
      fileSizeLabel: '98 KB',
      docRef: 'MT103-PL-270609',
      issuedBy: 'Pacific Living Imports LLC (USA)',
      issuedDate: '09/06/2027',
      stampText: 'PAID 100% T/T',
      keyValues: [
        { label: 'Payer (Importer)', value: 'Pacific Living Imports LLC — Los Angeles, CA' },
        { label: 'Beneficiary (Exporter)', value: 'Woodcraft Vietnam Co., Ltd. — Hai Phong' },
        { label: 'Payment Status', value: '100% T/T Advance Received' },
        { label: 'Consignee Release Request', value: 'Request electronic cargo release without couriered paper B/L originals' },
      ],
    },
  ],

  // ==========================================================
  // LAB 4: LAB-AIR-01 — AIR FREIGHT & IATA DGR
  // ==========================================================
  'air-freight-ops-lab': [
    {
      id: 'air01_msds',
      filename: 'MSDS_UN3480_Lithium_Sec14.pdf',
      displayTitleVi: 'MSDS Mục 14 — Pin Lithium-ion Lắp rời',
      subtitleVi: 'Hướng dẫn an toàn hàng nguy hiểm hàng không (IATA DGR)',
      kind: 'DOCUMENT',
      fileSizeLabel: '215 KB',
      docRef: 'MSDS-VNE-LI27',
      issuedBy: 'VN Electronics JSC — EHS Lab',
      issuedDate: '05/05/2027',
      stampText: 'DGR REVIEW REQ',
      keyValues: [
        { label: 'UN Number', value: 'UN 3480' },
        { label: 'Proper Shipping Name', value: 'Lithium ion batteries (standalone / shipped separately)' },
        { label: 'Packing Instruction', value: 'IATA PI 965 — Cargo Aircraft Only (CAO)' },
        { label: 'Required Test Report', value: 'UN 38.3 Test Summary & Shipper Declaration for Dangerous Goods (DGD)' },
      ],
      sections: [
        {
          heading: 'Yêu cầu kiểm tra trước khi giao kho TCS/SCSC',
          bullets: [
            'Xác định đúng nhóm nguy hiểm (Hazard Class) cho pin Lithium theo quy chuẩn IATA DGR (nhóm hàng nguy hiểm hỗn hợp).',
            'Kiện hàng phải dán nhãn cảnh báo nguy hiểm tương ứng và nhãn "Cargo Aircraft Only" khi gửi theo PI 965.',
          ],
        },
      ],
    },
    {
      id: 'air01_rates',
      filename: 'Air_Cargo_Dims_And_Rates.xlsx',
      displayTitleVi: 'Packing List & Bảng cước SGN → FRA',
      subtitleVi: 'Kích thước 6 kiện điện tử, phụ phí AWB/FSC và các bậc TACT',
      kind: 'SPREADSHEET',
      fileSizeLabel: '54 KB',
      docRef: 'AIR-FRA-2706',
      issuedBy: 'Airline Cargo Desk (SGN)',
      issuedDate: '16/06/2027',
      sheetName: 'Cargo_And_Rate',
      tableHeaders: ['Item / Tier', 'Detail', 'Rate / Value', 'Notes'],
      tableRows: [
        ['Cargo Qty', '6 cartons (Electronic modules + Li-ion)', '40 × 40 × 40 cm / ctn', '7.0 kg Gross / ctn'],
        ['Normal (N)', '< 45 kg CW', 'USD 5.40 / kg', 'IATA ÷ 6,000'],
        ['Q45 (+45 kg)', '45 – 99 kg CW', 'USD 4.20 / kg', 'IATA ÷ 6,000'],
        ['Q100 (+100 kg)', '100 – 299 kg CW', 'USD 3.50 / kg', 'Kiểm tra Breakpoint'],
        ['AWB / FSC', 'Surcharges', 'AWB USD 35 · FSC USD 0.60/kg CW', 'Apply on CW'],
      ],
      footnoteVi: 'Luôn so sánh chi phí thực tế tại bậc hiện tại với mức tối thiểu của bậc trên để tránh bẫy Breakpoint.',
    },
    {
      id: 'air01_sop',
      filename: 'Consol_Air_SOP_Brief.pdf',
      displayTitleVi: 'Quy trình Gom hàng Air (Consol SOP)',
      subtitleVi: 'Phân biệt vai trò hãng bay và Forwarder khi phát hành vận đơn',
      kind: 'DOCUMENT',
      fileSizeLabel: '92 KB',
      docRef: 'SOP-AIR-CONSOL-04',
      issuedBy: 'LogiMaster Air Operations',
      issuedDate: '01/03/2027',
      sections: [
        {
          heading: 'Cấu trúc 2 tầng vận đơn trong lô Consol',
          bullets: [
            'Hãng hàng không (Airline) phát hành 01 vận đơn tổng cho Forwarder gom cả lô lớn.',
            'Forwarder phát hành vận đơn nhà cho từng chủ hàng lẻ (Shipper) đi chung lô gom đó.',
          ],
        },
      ],
    },
  ],

  // ==========================================================
  // LAB 5: LAB-CUS-01 — CUSTOMS CLEARANCE (SIMULATION)
  // ==========================================================
  'customs-clearance-lab': [
    {
      id: 'cus01_inv',
      filename: 'Import_Invoice_OsakaPump.pdf',
      displayTitleVi: 'Commercial Invoice Nhập khẩu (FOB Osaka)',
      subtitleVi: '20 máy bơm ly tâm công nghiệp từ Nhật Bản về Hải Phòng',
      kind: 'DOCUMENT',
      fileSizeLabel: '162 KB',
      docRef: 'INV-OPT-270608',
      issuedBy: 'Osaka Pump Tech KK (Japan)',
      issuedDate: '08/06/2027',
      stampText: 'MÔ PHỎNG ĐÀO TẠO',
      parties: [
        { role: 'EXPORTER / SELLER', name: 'Osaka Pump Tech KK', detail: 'Chuo-ku, Osaka, Japan' },
        { role: 'IMPORTER / BUYER', name: 'IndusVN Manufacturing JSC', detail: 'Dinh Vu Industrial Zone, Hai Phong (VNHPH)' },
      ],
      tableHeaders: ['Line', 'Description', 'HS Ref (Training)', 'Qty', 'Total FOB (USD)'],
      tableRows: [['1', 'Industrial Centrifugal Water Pump (Series CP-200)', '8413.70.xx', '20 units', '20,000.00']],
      footnoteVi: 'DỮ LIỆU MÔ PHỎNG ĐÀO TẠO: Không sử dụng hồ sơ này để nộp tờ khai thật lên VNACCS/VCIS.',
    },
    {
      id: 'cus01_frt',
      filename: 'Freight_Insurance_And_FX_Note.pdf',
      displayTitleVi: 'Debit Note Cước, Bảo hiểm & Tỷ giá',
      subtitleVi: 'Các khoản điều chỉnh cộng vào trị giá tính thuế Hải quan',
      kind: 'DOCUMENT',
      fileSizeLabel: '88 KB',
      docRef: 'DN-OFI-270615',
      issuedBy: 'Forwarder & Training Customs Desk',
      issuedDate: '15/06/2027',
      stampText: 'SIMULATED RATE',
      keyValues: [
        { label: 'Ocean Freight (Osaka → Hai Phong)', value: 'USD 1,500.00 (Prepaid separately by buyer)' },
        { label: 'Marine Insurance Certificate', value: 'USD 100.00 (Purchased separately by buyer)' },
        { label: 'Training Customs Exchange Rate', value: '25,000 VND / USD' },
      ],
      footnoteVi: 'Theo nguyên tắc trị giá giao dịch nhập khẩu tại Việt Nam, cước vận tải quốc tế và bảo hiểm đến cửa khẩu nhập đầu tiên phải cộng vào giá FOB.',
    },
    {
      id: 'cus01_pol',
      filename: 'CO_CPTPP_And_Customs_Policy.pdf',
      displayTitleVi: 'Biểu thuế Bài tập & Quy định Tổ chức 2025',
      subtitleVi: 'So sánh MFN vs CPTPP, quy trình phân luồng và QĐ 382/QĐ-BTC',
      kind: 'DOCUMENT',
      fileSizeLabel: '128 KB',
      docRef: 'POL-VN-2025-SIM',
      issuedBy: 'LogiMaster Regulatory Briefing',
      issuedDate: '01/03/2025',
      stampText: 'UPDATED 03/2025',
      keyValues: [
        { label: 'Thuế NK thông thường bài tập (không C/O)', value: '5%' },
        { label: 'Thuế NK ưu đãi bài tập (có C/O CPTPP hợp lệ)', value: '0%' },
        { label: 'Thuế GTGT (VAT) bài tập', value: '10% (áp dụng trên CIF VND + Thuế NK)' },
        { label: 'Văn bản cơ cấu tổ chức', value: 'NĐ 29/2025/NĐ-CP & QĐ 382/QĐ-BTC (hiệu lực từ 01/03/2025)' },
      ],
      sections: [
        {
          heading: '3 Luồng kiểm tra Hải quan (VNACCS)',
          bullets: [
            'Luồng Xanh: Miễn kiểm tra chi tiết hồ sơ và miễn kiểm tra thực tế hàng hóa.',
            'Luồng Vàng: Kiểm tra chi tiết hồ sơ chứng từ điện tử/giấy.',
            'Luồng Đỏ: Kiểm tra chi tiết hồ sơ và kiểm tra thực tế hàng hóa.',
          ],
        },
      ],
    },
  ],

  // ==========================================================
  // LAB 6: LAB-WMS-01 — WAREHOUSE MANAGEMENT
  // ==========================================================
  'warehouse-wms-lab': [
    {
      id: 'wms01_asn',
      filename: 'ASN_Inbound_Tally_Dock03.xlsx',
      displayTitleVi: 'Biên bản Nhận hàng vs ASN (Dock 03)',
      subtitleVi: 'Số lượng dự kiến, thực nhận, hư hỏng và vùng nhiệt độ bảo quản',
      kind: 'SPREADSHEET',
      fileSizeLabel: '62 KB',
      docRef: 'GRN-D03-270618',
      issuedBy: 'Inbound Receiving Clerk — Dock 03',
      issuedDate: '18/06/2027',
      sheetName: 'ASN_vs_Actual',
      tableHeaders: ['SKU', 'Product Name', 'Class / Temp', 'ASN Qty', 'Actual Received', 'Damaged'],
      tableRows: [
        ['SKU-A01', 'Nước khoáng 500ml', 'Class A (Fast) · AMBIENT', 500, 488, 4],
        ['SKU-C09', 'Sữa chua tiệt trùng', 'Cold 2–6°C · COLD', 200, 200, 0],
        ['SKU-B12', 'Bánh quy hộp thiếc', 'Class C (Slow) · AMBIENT', 150, 150, 0],
      ],
      footnoteVi: 'Hàng móp hỏng (Damaged) bắt buộc tách sang khu Quarantine/Hold để lập biên bản OS&D — không cộng vào tồn khả dụng.',
    },
    {
      id: 'wms01_bins',
      filename: 'WMS_Bin_Directory.xlsx',
      displayTitleVi: 'Danh mục Vị trí Kệ trống (Bin Map)',
      subtitleVi: 'Đặc điểm khu vực Fast Zone, Kho lạnh và Kệ cao tầng',
      kind: 'SPREADSHEET',
      fileSizeLabel: '44 KB',
      docRef: 'WMS-MAP-2706',
      issuedBy: 'Warehouse Control System',
      issuedDate: '18/06/2027',
      sheetName: 'Empty_Bins',
      tableHeaders: ['Bin Code', 'Zone Description', 'Temp Spec', 'Status'],
      tableRows: [
        ['A-01-01', 'Fast Zone (Sát cửa xuất Dispatch Dock)', 'AMBIENT', 'EMPTY'],
        ['COLD-02-01', 'Cold Room (2–6°C)', 'COLD', 'EMPTY'],
        ['C-09-03', 'High Bay Far Corner (Chậm luân chuyển)', 'AMBIENT', 'EMPTY'],
      ],
    },
    {
      id: 'wms01_lots',
      filename: 'Cold_Lots_And_CycleCount.xlsx',
      displayTitleVi: 'Báo cáo Lot HSD & Kiểm kê Cycle Count',
      subtitleVi: 'Danh sách hạn sử dụng SKU-C09 và kết quả đếm 100 SKU',
      kind: 'SPREADSHEET',
      fileSizeLabel: '51 KB',
      docRef: 'CC-2706-W25',
      issuedBy: 'Inventory Control Team',
      issuedDate: '18/06/2027',
      sheetName: 'FEFO_And_IRA',
      tableHeaders: ['Lot ID', 'SKU', 'Expiry Date (HSD)', 'On-Hand Qty'],
      tableRows: [
        ['LOT-2409', 'SKU-C09', '2027-02-15', 80],
        ['LOT-2411', 'SKU-C09', '2027-01-05', 120],
        ['LOT-2412', 'SKU-C09', '2027-06-30', 150],
      ],
      keyValues: [
        { label: 'Tổng SKU kiểm kê Cycle Count', value: '100 SKU' },
        { label: 'Số SKU khớp hệ thống WMS', value: '95 SKU' },
        { label: 'Nguyên tắc xuất kho yêu cầu', value: 'FEFO (First Expired, First Out)' },
      ],
    },
  ],

  // ==========================================================
  // LAB 7: LAB-SCM-01 — SUPPLY CHAIN PLANNING
  // ==========================================================
  'scm-planning-lab': [
    {
      id: 'scm01_params',
      filename: 'Inventory_Planning_Params.xlsx',
      displayTitleVi: 'Bộ Tham số Nhu cầu & Chi phí Tồn kho',
      subtitleVi: 'Dữ liệu đầu vào mô hình EOQ, Safety Stock & Reorder Point',
      kind: 'SPREADSHEET',
      fileSizeLabel: '48 KB',
      docRef: 'SOP-INV-Q2',
      issuedBy: 'Demand & Inventory Planning Dept.',
      issuedDate: '15/06/2027',
      sheetName: 'Planning_Inputs',
      tableHeaders: ['Symbol', 'Parameter Name', 'Value', 'Unit'],
      tableRows: [
        ['D', 'Annual Demand (Nhu cầu năm)', 10000, 'units/year'],
        ['S', 'Ordering Cost (Chi phí mỗi lần đặt)', 50, 'USD/order'],
        ['H', 'Holding Cost (Chi phí lưu kho năm)', 4, 'USD/unit/year'],
        ['d', 'Avg. Daily Demand (Nhu cầu TB/ngày)', 40, 'units/day'],
        ['L', 'Lead Time (Thời gian cung ứng)', 9, 'days'],
        ['σ_d', 'Std Dev of Daily Demand', 8, 'units/day'],
        ['Z', 'Service Factor (95% CSL)', 1.65, 'z-score'],
      ],
    },
    {
      id: 'scm01_mrp',
      filename: 'MRP_Week4_Worksheet.xlsx',
      displayTitleVi: 'Bảng Hoạch định Nhu cầu Vật tư (MRP)',
      subtitleVi: 'Dữ liệu Gross Requirement, On Hand và Scheduled Receipt Tuần 4',
      kind: 'SPREADSHEET',
      fileSizeLabel: '52 KB',
      docRef: 'MRP-W04-2706',
      issuedBy: 'Production Planning (PPC)',
      issuedDate: '16/06/2027',
      sheetName: 'MRP_Matrix',
      tableHeaders: ['MRP Line Item', 'Week 4 Value', 'Notes'],
      tableRows: [
        ['Gross Requirement', 500, 'Tổng nhu cầu sản xuất tuần 4'],
        ['Projected On Hand', 180, 'Tồn kho sẵn có đầu tuần 4'],
        ['Scheduled Receipts', 100, 'Lô hàng đang về đã phát PO'],
        ['Net Requirement', '[Cần tính]', 'Lượng cần phát lệnh đặt bổ sung'],
      ],
    },
  ],

  // ==========================================================
  // LAB 8: LAB-TMS-01 — TRANSPORT & FLEET
  // ==========================================================
  'transport-tms-lab': [
    {
      id: 'tms01_do',
      filename: 'Delivery_Orders_And_OTIF_Log.xlsx',
      displayTitleVi: 'Danh sách Đơn giao (DO) & Nhật ký OTIF',
      subtitleVi: 'Thông tin tuyến, kg/CBM/SLA và thống kê 20 đơn tuần qua',
      kind: 'SPREADSHEET',
      fileSizeLabel: '57 KB',
      docRef: 'TMS-DO-270618',
      issuedBy: 'Regional Distribution Hub (HCM)',
      issuedDate: '18/06/2027',
      sheetName: 'Orders_And_KPI',
      tableHeaders: ['DO ID', 'Route', 'Weight (kg)', 'Volume (CBM)', 'SLA Window'],
      tableRows: [
        ['DO-101', 'Bình Dương → Cát Lái', 4200, 18, '08:00–11:00'],
        ['DO-102', 'Quận 7 → Thủ Đức (Nội thành)', 1200, 6, '09:00–12:00'],
        ['DO-103', 'Đồng Nai → ICD Sóng Thần (Gấp)', 6800, 26, '10:00–14:00'],
      ],
      keyValues: [
        { label: 'Tổng số đơn tuần qua', value: '20 đơn' },
        { label: 'Đơn đúng giờ (On-Time)', value: '19 / 20' },
        { label: 'Đơn đủ lượng (In-Full)', value: '18 / 20' },
        { label: 'Đơn đạt đồng thời cả hai', value: '16 / 20' },
      ],
    },
    {
      id: 'tms01_fleet',
      filename: 'Fleet_Capacity_And_Tariff.xlsx',
      displayTitleVi: 'Danh sách Đội xe & Đơn giá/km',
      subtitleVi: 'Tải trọng tối đa, dung tích thùng và hạn chế nội thành',
      kind: 'SPREADSHEET',
      fileSizeLabel: '45 KB',
      docRef: 'FLT-ROSTER-27',
      issuedBy: 'Fleet Management Team',
      issuedDate: '01/06/2027',
      sheetName: 'Fleet_Tariff',
      tableHeaders: ['Vehicle Type', 'Max Payload (kg)', 'Max CBM', 'Cost (VND / km)', 'Operating Note'],
      tableRows: [
        ['Truck 1.5T', 1500, 8, 12000, 'Linh hoạt nội thành TP.HCM'],
        ['Truck 5T', 5000, 22, 20000, 'Phù hợp tuyến công nghiệp vừa'],
        ['Truck 8T', 8000, 32, 26000, 'Tuyến mẫu 45 km'],
      ],
    },
  ],

  // ==========================================================
  // LAB 9: LAB-CAP-01 — ENTERPRISE 3PL CAPSTONE
  // ==========================================================
  'enterprise-3pl-capstone-lab': [
    {
      id: 'cap01_po',
      filename: 'Customer_PO_SaigonApparel.pdf',
      displayTitleVi: 'Customer PO — Xuất khẩu May mặc sang Hà Lan',
      subtitleVi: 'Hợp đồng dịch vụ 3PL trọn gói VNSGN → NLRTM (CIF)',
      kind: 'DOCUMENT',
      fileSizeLabel: '198 KB',
      docRef: 'PO-SAG-2606-CAP',
      issuedBy: 'Saigon Apparel Group',
      issuedDate: '16/06/2027',
      stampText: 'CAPSTONE PROJECT',
      parties: [
        { role: 'CLIENT / SHIPPER', name: 'Saigon Apparel Group', detail: 'HCMC, Vietnam' },
        { role: 'CONSIGNEE (EU)', name: 'Benelux Fashion BV', detail: 'Rotterdam, Netherlands (EU)' },
      ],
      keyValues: [
        { label: 'Job Reference', value: 'LM-3PL-CAP-2606' },
        { label: 'Shipment Scope', value: "1 × 40'HC · 1,000 ctns Garments · GW 12,000 kg · 61.5 CBM" },
        { label: 'Incoterms® 2020', value: 'CIF Rotterdam Port (NLRTM)' },
        { label: 'Agreed Selling Rate (AR)', value: 'USD 3,850.00 All-in CIF' },
      ],
    },
    {
      id: 'cap01_cost',
      filename: '3PL_Vendor_Cost_Sheet.xlsx',
      displayTitleVi: 'Bảng Giá vốn Nhà cung cấp (Buying Cost)',
      subtitleVi: 'Chi tiết O/F, Local/Trucking, Customs/C/O, Insurance & Tare 40HC',
      kind: 'SPREADSHEET',
      fileSizeLabel: '74 KB',
      docRef: 'CST-3PL-2606',
      issuedBy: 'LogiMaster 3PL Pricing Desk',
      issuedDate: '17/06/2027',
      sheetName: 'Vendor_AP_Breakdown',
      tableHeaders: ['Cost Component (AP)', 'Vendor / Carrier', 'Amount (USD)'],
      tableRows: [
        ['Ocean Freight (VNSGN → NLRTM)', 'CMA CGM Direct', 2400],
        ['Origin Local Charges & Trucking', 'Cat Lai Depot / Fleet', 450],
        ['Customs Clearance & C/O Service', 'Customs Broker Team', 120],
        ['Marine Cargo Insurance (CIF)', 'Marine Underwriter', 80],
      ],
      keyValues: [
        { label: "Equipment Tare Weight (40'HC)", value: '3,750 kg' },
        { label: 'Cargo Gross Weight', value: '12,000 kg' },
      ],
    },
    {
      id: 'cap01_comp',
      filename: 'EU_Export_Trade_Compliance.pdf',
      displayTitleVi: 'Sổ tay Tuân thủ Incoterms® 2020 & EVFTA',
      subtitleVi: 'Quy chuẩn bảo hiểm tối thiểu CIF vs CIP và chứng nhận xuất xứ EU',
      kind: 'DOCUMENT',
      fileSizeLabel: '108 KB',
      docRef: 'REF-EVFTA-2020',
      issuedBy: 'Trade Compliance Office',
      issuedDate: '01/01/2027',
      sections: [
        {
          heading: 'Lưu ý trọng tâm khi điều hành lô CIF sang EU',
          bullets: [
            'Incoterms® 2020 giữ nguyên mức bảo hiểm tối thiểu ICC (C) cho điều kiện đường biển CIF, và nâng lên ICC (A) cho CIP.',
            'Hàng xuất khẩu từ Việt Nam sang các nước thành viên EU (bao gồm Hà Lan) sử dụng cơ chế xuất xứ EVFTA để hưởng ưu đãi thuế.',
          ],
        },
      ],
    },
  ],

  // ==========================================================
  // CASE STUDIES (7 CASES)
  // ==========================================================
  'ff-blank-sailing-delay': [
    {
      id: 'bs_adv',
      filename: 'Carrier_Blank_Sailing_Advisory.pdf',
      displayTitleVi: 'Thông báo Hủy chuyến (Blank Sailing Notice)',
      subtitleVi: 'Công văn khẩn từ hãng tàu sáng 18/06 kèm 2 lịch thay thế',
      kind: 'DOCUMENT',
      fileSizeLabel: '154 KB',
      docRef: 'ADV-BS-270618',
      issuedBy: 'Global Ocean Carrier Desk',
      issuedDate: '18/06/2027 · 08:15',
      stampText: 'URGENT ADVISORY',
      keyValues: [
        { label: 'Affected Vessel', value: 'MV OCEAN NOVA — ETD 20/06/2027 (CANCELLED)' },
        { label: 'Reason', value: 'Severe weather & mother-vessel port congestion' },
        { label: 'Alternative 1 (Feeder)', value: 'Feeder via Singapore — ETD 21/06 · +USD 300/cont (+USD 600 total 2×40\'HC)' },
        { label: 'Alternative 2 (Next Direct)', value: 'Next direct sailing — ETD 27/06 · USD 0 surcharge' },
      ],
      footnoteVi: 'Cần xác nhận đổi lịch với hãng tàu ngay trong ngày 18/06 để giữ slot container.',
    },
    {
      id: 'bs_lc',
      filename: 'LC_MT700_NordicHome.pdf',
      displayTitleVi: 'Trích lục L/C MT700 — Nordic Home BV',
      subtitleVi: 'Kiểm tra cứng Latest Shipment Date & điều khoản Transshipment',
      kind: 'SWIFT_MT700',
      fileSizeLabel: '126 KB',
      docRef: 'MT700-NH-270610',
      issuedBy: 'Nordic Trade Bank, Rotterdam',
      issuedDate: '10/06/2027',
      stampText: 'L/C EXTRACT',
      swiftFields: [
        { tag: '43T', name: 'Transshipment', value: 'ALLOWED' },
        { tag: '44C', name: 'Latest Date of Shipment', value: '270624 (24/06/2027)' },
        { tag: '44E', name: 'Port of Loading', value: 'CAT LAI, VIETNAM (VNSGN)' },
        { tag: '44F', name: 'Port of Discharge', value: 'ROTTERDAM, NETHERLANDS (NLRTM)' },
        { tag: '47A', name: 'Penalty / Amendment Estimate', value: 'Late shipment discrepancy/amendment approx. USD 1,200 + delayed payment' },
      ],
    },
  ],

  'ff-incomplete-rfq-demdet': [
    {
      id: 'dem_msg',
      filename: 'Customer_Zalo_Transcript.pdf',
      displayTitleVi: 'Tin nhắn Khách hàng SME & Khiếu nại',
      subtitleVi: 'Yêu cầu báo giá thiếu dữ liệu kỹ thuật',
      kind: 'DOCUMENT',
      fileSizeLabel: '68 KB',
      docRef: 'MSG-SME-02',
      issuedBy: 'Sales Inbox Transcript',
      issuedDate: '18/06/2027',
      sections: [
        {
          heading: 'Nội dung tin nhắn khách hàng',
          paragraphs: [
            '"Báo giá gấp vận chuyển máy về Việt Nam hết bao nhiêu? Hàng từ Thượng Hải về Cát Lái. Đợt trước tôi bị hãng tàu thu thêm 8 triệu phí lưu cont rất vô lý!"',
          ],
        },
      ],
    },
    {
      id: 'dem_bill',
      filename: 'Previous_DEM_Debit_Note.xlsx',
      displayTitleVi: 'Hóa đơn Phí Lưu bãi Lô trước (DEM)',
      subtitleVi: 'Chi tiết số ngày nằm bãi Cát Lái vượt Free Time',
      kind: 'SPREADSHEET',
      fileSizeLabel: '42 KB',
      docRef: 'DN-DEM-OLD',
      issuedBy: 'Carrier Import Desk',
      issuedDate: '02/06/2027',
      sheetName: 'DEM_Breakdown',
      tableHeaders: ['Metric', 'Value', 'Remarks'],
      tableRows: [
        ['Free Time Granted', '7 days', 'Combined DEM/DET not requested'],
        ['Actual Days Inside Cat Lai CY', '12 days', 'Delayed import documentation'],
        ['Overdue Days Charged', '5 days', 'Inside terminal → Demurrage (DEM)'],
        ['Total Billed', '8,000,000 VND', 'Disputed by SME customer'],
      ],
    },
  ],

  'ie-invoice-pl-discrepancy': [
    {
      id: 'disc_audit',
      filename: 'Draft_CI_vs_PL_Audit.xlsx',
      displayTitleVi: 'Bảng Đối chiếu Sai lệch CI vs Packing List',
      subtitleVi: 'So sánh số thùng & chính tả tên Consignee trước giờ Cut-off',
      kind: 'SPREADSHEET',
      fileSizeLabel: '51 KB',
      docRef: 'AUD-DOC-03',
      issuedBy: 'Export Docs QC Check',
      issuedDate: '18/06/2027',
      sheetName: 'CI_vs_PL_Diff',
      tableHeaders: ['Field', 'Commercial Invoice (Draft)', 'Packing List (Draft)', 'Status'],
      tableRows: [
        ['Carton Quantity', '1,000 cartons', '1,050 cartons', 'MISMATCH!'],
        ['Total Value', 'USD 50,000', 'N/A (GW 10,500 kg)', 'VERIFY TALLY'],
        ['Consignee Name', 'ABC TRADING GMBH', 'ABC TRADINGS GMBH', 'SPELLING DIFF!'],
      ],
    },
    {
      id: 'disc_lc',
      filename: 'LC_MT700_ABC_Trading.pdf',
      displayTitleVi: 'Trích lục Điều khoản L/C (ABC TRADING GMBH)',
      subtitleVi: 'Quy chuẩn kiểm tra nghiêm ngặt theo UCP 600',
      kind: 'SWIFT_MT700',
      fileSizeLabel: '94 KB',
      docRef: 'MT700-ABC-03',
      issuedBy: 'Issuing Bank (Germany)',
      issuedDate: '05/06/2027',
      swiftFields: [
        { tag: '50', name: 'Applicant (Exact)', value: 'ABC TRADING GMBH' },
        { tag: '46A', name: 'Consistency Requirement', value: 'Quantity, weight and party names must be consistent across CI, P/L, B/L and C/O.' },
      ],
    },
  ],

  'ie-wrong-hs-co-rejection': [
    {
      id: 'hs_co',
      filename: 'CO_Form_VK_Korea.pdf',
      displayTitleVi: 'Bản nháp C/O Form VK (Korea → VN)',
      subtitleVi: 'Mã HS ghi nhận 8504.40.90 cần đối chiếu kỹ thuật',
      kind: 'DOCUMENT',
      fileSizeLabel: '132 KB',
      docRef: 'CO-VK-KR27',
      issuedBy: 'Korea Exporter / Chamber',
      issuedDate: '12/06/2027',
      keyValues: [
        { label: 'HS Code on C/O', value: '8504.40.90' },
        { label: 'Preference Claimed', value: 'VKFTA (0% target)' },
      ],
    },
    {
      id: 'hs_spec',
      filename: 'Product_Tech_Spec_And_Tax.pdf',
      displayTitleVi: 'Catalogue Kỹ thuật & Rủi ro Chênh lệch Thuế',
      subtitleVi: 'Phân loại nội bộ dự kiến 8543.70.90 và chênh lệch 85tr VND',
      kind: 'DOCUMENT',
      fileSizeLabel: '118 KB',
      docRef: 'SPEC-ENG-04',
      issuedBy: 'Engineering & Compliance Team',
      issuedDate: '15/06/2027',
      keyValues: [
        { label: 'Proposed HS (per Catalogue)', value: '8543.70.90' },
        { label: 'Estimated Tax Variance', value: '~85,000,000 VND' },
        { label: 'Compliance Principle', value: 'Classify per WCO HS 2022 GRI 1–6 rules based on objective technical function.' },
      ],
    },
  ],

  'wh-inventory-variance-fefo': [
    {
      id: 'wh_var',
      filename: 'Cycle_Count_Variance_Log.xlsx',
      displayTitleVi: 'Biên bản Kiểm kê Cycle Count Lệch tồn',
      subtitleVi: 'Phát hiện 120 thùng put-away nhầm Bin chưa quét RF',
      kind: 'SPREADSHEET',
      fileSizeLabel: '46 KB',
      docRef: 'CC-VAR-05',
      issuedBy: 'FMCG Warehouse Supervisor',
      issuedDate: '18/06/2027',
      sheetName: 'Variance_Report',
      tableHeaders: ['Location (Bin)', 'WMS System Qty', 'Physical Count', 'Status'],
      tableRows: [
        ['A-02-01 (Primary)', 500, 380, 'Short -120 ctns'],
        ['C-08-02 (Wrong Bin)', 0, 120, 'Found unscanned (Lot A)'],
      ],
    },
    {
      id: 'wh_exp',
      filename: 'Near_Expiry_LotA_Alert.pdf',
      displayTitleVi: 'Cảnh báo Hạn sử dụng Lot A (Còn 25 ngày)',
      subtitleVi: 'Rủi ro hủy hàng nếu không chuyển Bin & xuất FEFO gấp',
      kind: 'DOCUMENT',
      fileSizeLabel: '76 KB',
      docRef: 'QA-EXP-LOTA',
      issuedBy: 'Quality Assurance (QA)',
      issuedDate: '18/06/2027',
      stampText: 'EXPIRY ALERT',
      keyValues: [
        { label: 'SKU / Batch', value: 'Plant Milk — Lot A (120 cartons affected)' },
        { label: 'Remaining Shelf Life', value: '25 days to expiry' },
        { label: 'Root Cause Note', value: 'Night-shift put-away omitted barcode scan confirmation' },
      ],
    },
  ],

  'tr-late-delivery-capacity': [
    {
      id: 'tr_rpt',
      filename: 'Driver_Breakdown_Report.pdf',
      displayTitleVi: 'Báo cáo Sự cố Xe tải 10T (11:00)',
      subtitleVi: 'Vị trí hỏng máy cách điểm giao siêu thị 60 km',
      kind: 'DOCUMENT',
      fileSizeLabel: '82 KB',
      docRef: 'FLEET-INC-06',
      issuedBy: 'Driver / Fleet Monitor',
      issuedDate: '18/06/2027 · 11:00',
      stampText: 'BREAKDOWN ALERT',
      keyValues: [
        { label: 'Cargo', value: '10 MT FMCG (20 pallets)' },
        { label: 'Remaining Distance', value: '60 km to Supermarket DC' },
        { label: 'Receiving Slot Deadline', value: '17:00 today (6 hours remaining)' },
      ],
    },
    {
      id: 'tr_cost',
      filename: 'Spot_Backup_vs_Penalty.xlsx',
      displayTitleVi: 'So sánh Thuê xe Spot vs Phạt trễ Slot',
      subtitleVi: 'Phương án chuyển tải 2×5T kịp 15:30 vs chờ sửa xe 21:00',
      kind: 'SPREADSHEET',
      fileSizeLabel: '41 KB',
      docRef: 'BCP-TR-06',
      issuedBy: 'TMS Dispatch Desk',
      issuedDate: '18/06/2027 · 11:10',
      sheetName: 'Cost_Comparison',
      tableHeaders: ['Option', 'Estimated Arrival', 'Direct Cost / Penalty', 'Slot Status'],
      tableRows: [
        ['2 × 5T Spot Transload', '15:30', '2,800,000 VND', 'On-Time (< 17:00)'],
        ['Wait Main Truck Repair', '21:00', '7,500,000 VND (~$300 penalty)', 'Missed Slot'],
      ],
    },
  ],

  'sc-demand-spike-shortage': [
    {
      id: 'sc_lt',
      filename: 'Supplier_LeadTime_Notice.pdf',
      displayTitleVi: 'Thông báo Kéo dài Lead Time Nhà cung cấp',
      subtitleVi: 'Đường biển tăng từ 14 lên 28 ngày; tùy chọn Air 5 ngày',
      kind: 'DOCUMENT',
      fileSizeLabel: '110 KB',
      docRef: 'SUP-LT-2706',
      issuedBy: 'Overseas PCB Supplier',
      issuedDate: '18/06/2027',
      stampText: 'SUPPLY DISRUPTION',
      keyValues: [
        { label: 'New Ocean Lead Time', value: '28 days (previously 14 days)' },
        { label: 'Air Freight Option', value: '5 days transit (+USD 4.00 / unit premium)' },
        { label: 'Demand Surge', value: '+60% year-end orders' },
      ],
    },
    {
      id: 'sc_run',
      filename: 'LineDown_Runout_Model.xlsx',
      displayTitleVi: 'Bảng Tính Tồn kho & Thiệt hại Dừng máy',
      subtitleVi: 'Tốc độ tiêu thụ 200 bộ/ngày vs 2,000 bộ tồn kho',
      kind: 'SPREADSHEET',
      fileSizeLabel: '53 KB',
      docRef: 'SOP-RISK-07',
      issuedBy: 'Supply Chain Analytics',
      issuedDate: '18/06/2027',
      sheetName: 'Runout_Model',
      tableHeaders: ['Metric', 'Value', 'Impact'],
      tableRows: [
        ['Daily Line Burn Rate', '200 units / day', 'Factory continuous run'],
        ['Current Inventory On-Hand', '2,000 units', '10 days of cover'],
        ['Gap vs 28-day Sea Lead Time', '18 days uncovered', '3,600+ units urgent gap'],
        ['Line-Down Penalty', 'USD 25,000 / day', 'Severe risk if unmitigated'],
      ],
    },
  ],
};

export function getAttachmentsBySlug(slug: string): DossierAttachment[] {
  return DOSSIER_ATTACHMENTS_BY_SLUG[slug] || [];
}

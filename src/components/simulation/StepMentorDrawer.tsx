'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  X,
  BookOpen,
  AlertCircle,
  Lightbulb,
  Calculator,
  Bot,
} from 'lucide-react';
import type { SimulationScenario, ProcessNodeDef } from '@/lib/simulation-types';

const DOMAIN_FORMULAS: Record<string, Array<{ title: string; formula: string; note: string }>> = {
  Documentation: [
    { title: 'Gross Weight (Hàng hóa)', formula: 'GW = Net Weight + Trọng lượng bao bì', note: 'Tiền hàng cà phê/nông sản thường nhân với Net Weight, còn vận tải dùng GW.' },
    { title: 'SOLAS VGM (Method 2)', formula: 'VGM = Gross Weight hàng + Tare container', note: 'Bắt buộc trước giờ cắt máng — thiếu VGM cảng từ chối xếp tàu.' },
    { title: 'Freight Term trên B/L', formula: 'CIF/CFR/CIP/CPT → Prepaid | FOB/EXW → Collect', note: 'Phải khớp với hợp đồng và thư tín dụng L/C.' },
  ],
  'Freight Forwarding': [
    { title: 'Thể tích LCL (CBM)', formula: 'CBM = (Dài × Rộng × Cao cm × Số kiện) ÷ 1,000,000', note: 'Quy tắc W/M: 1 CBM = 1,000 kg (1 MT), chọn số lớn hơn.' },
    { title: 'Air Volumetric Weight', formula: 'VW (kg) = (Dài × Rộng × Cao cm × Số kiện) ÷ 6,000', note: 'Hàng không thông thường IATA chia 6,000 (chuyển phát nhanh mới chia 5,000).' },
    { title: 'Lợi nhuận gộp (Job P&L)', formula: 'Gross Profit = Selling Rate − Total Buying Cost', note: 'Đừng quên cộng đủ Local charges, bảo hiểm và phí thông quan.' },
  ],
  'Ocean Freight': [
    { title: 'Dung tích hữu dụng container', formula: "20'GP ≈ 28 CBM | 40'GP ≈ 58 CBM | 40'HC ≈ 68 CBM", note: 'Luôn so sánh dung tích xếp thực tế thay vì dung tích lý thuyết.' },
    { title: 'DEM vs DET vs Storage', formula: 'DEM: trong bãi cảng | DET: ngoài cảng', note: 'Storage là phí lưu bãi do cảng thu; DEM/DET do hãng tàu thu.' },
    { title: 'B/L Release Method', formula: 'T/T 100% → Telex/SWB | L/C → Original B/L (3/3)', note: 'Luôn kiểm tra điều khoản thanh toán trước khi chọn hình thức phát hành.' },
  ],
  'Air Freight': [
    { title: 'Chargeable Weight (CW)', formula: 'CW = max(Gross Weight, Volumetric Weight)', note: 'Cước chính & phụ phí FSC/SSC đều tính theo Chargeable Weight.' },
    { title: 'Breakpoint Rule (TACT)', formula: 'So sánh CW × giá bậc hiện tại vs Mốc trên × giá bậc trên', note: 'Chỉ nâng bậc khi tổng tiền của bậc trên rẻ hơn!' },
    { title: 'Pin Lithium (IATA DGR)', formula: 'Class 9 · Yêu cầu MSDS + UN 38.3 Test Summary', note: 'Tuyệt đối không khai gian là hàng thường.' },
  ],
  Customs: [
    { title: 'Trị giá tính thuế CIF', formula: 'CIF = FOB + Ocean Freight + Insurance', note: 'Quy đổi sang VND theo tỷ giá tính thuế trước khi tính thuế NK.' },
    { title: 'Thuế GTGT (VAT) Nhập khẩu', formula: 'VAT = (CIF_VND + Thuế NK) × %VAT', note: 'Luôn cộng Thuế NK vào cơ sở tính VAT!' },
    { title: 'Phân luồng tờ khai', formula: 'Xanh: Miễn KT | Vàng: KT hồ sơ | Đỏ: KT hồ sơ + thực tế', note: 'Từ 01/03/2025: Cục Hải quan trực thuộc Bộ Tài chính (QĐ 382/QĐ-BTC).' },
  ],
  Warehouse: [
    { title: 'Hàng đạt chuẩn nhập kho', formula: 'Good Qty = Thực nhận − Hàng hỏng/lỗi', note: 'Hàng hỏng chuyển sang khu Quarantine/Hold để lập biên bản OS&D.' },
    { title: 'FEFO vs FIFO', formula: 'FEFO: Hết hạn trước xuất trước | FIFO: Nhập trước xuất trước', note: 'Thực phẩm & dược phẩm bắt buộc ưu tiên FEFO.' },
    { title: 'Tỷ lệ chính xác tồn kho', formula: 'IRA (%) = (Số SKU khớp thực tế ÷ Tổng SKU kiểm kê) × 100', note: 'Ngưỡng chuẩn kho chuyên nghiệp thường hướng tới ≥ 98–99%.' },
  ],
  'Supply Chain': [
    { title: 'Lượng đặt hàng kinh tế (EOQ)', formula: 'EOQ = √[(2 × D × S) ÷ H]', note: 'Điểm giao nhau giữa chi phí đặt hàng và chi phí lưu kho năm.' },
    { title: 'Safety Stock (SS)', formula: 'SS = Z × σ_d × √L', note: 'Nhớ lấy căn bậc 2 của Lead Time L (ngày)!' },
    { title: 'MRP Net Requirement', formula: 'Net = Gross Req − On Hand − Scheduled Receipt', note: 'Đây là lượng cần phát lệnh đặt hàng/sản xuất mới.' },
  ],
  Transportation: [
    { title: 'Ràng buộc gán xe kép', formula: 'Trọng lượng ≤ Max kg VÀ Thể tích ≤ Max CBM', note: 'Nhớ xét thêm giờ cấm tải nội thành với đơn giao trung tâm.' },
    { title: 'KPI OTIF', formula: 'OTIF = (Đơn VỪA đúng giờ VỪA đủ lượng ÷ Tổng đơn) × 100', note: 'Không lấy trung bình cộng của On-Time và In-Full!' },
  ],
};

export function StepMentorDrawer({
  open,
  onClose,
  title,
  domain,
  activeSection,
  activeNode,
  scenario,
  relatedLessonSlug,
  returnPath,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  domain: string;
  activeSection?: string;
  activeNode?: ProcessNodeDef | null;
  scenario?: SimulationScenario | null;
  relatedLessonSlug?: string | null;
  returnPath: string;
}) {
  if (!open) return null;

  const formulas = DOMAIN_FORMULAS[domain] || DOMAIN_FORMULAS['Freight Forwarding'];
  const lessonSlug = activeNode?.relatedLessonSlug || relatedLessonSlug;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-[#060d17]/50 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#dce2ea] dark:bg-[#0c1726] dark:border-slate-700">
        {/* Header */}
        <div className="bg-[#0a1628] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-petrol-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Cố vấn Chặng hiện tại (Không lộ đáp án)
            </div>
            <h3 className="text-sm font-bold mt-1 leading-snug">
              {activeSection || activeNode?.titleVi || title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cố vấn"
            className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Active Context */}
          {activeNode && (
            <div className="panel-inset p-3.5 space-y-1.5">
              <div className="font-mono text-[10px] font-bold uppercase text-petrol-700 dark:text-petrol-300 flex items-center gap-1.5">
                <Lightbulb className="h-3.5 w-3.5" /> Gợi ý Tư duy tại Bước {activeNode.stepNumber}
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                Hãy kiểm tra kỹ hồ sơ đầu vào: <strong>{activeNode.inputs.join(', ')}</strong>. Vai trò xử lý chính là <strong>{activeNode.responsibleParty}</strong> ({activeNode.department}).
              </p>
            </div>
          )}

          {/* Formulas & Rules */}
          <div className="space-y-2.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Calculator className="h-3.5 w-3.5 text-petrol-600" /> Công thức &amp; Quy tắc Nghiệp vụ Liên quan
            </div>
            {formulas.map((fm) => (
              <div key={fm.title} className="rounded-lg border border-slate-200 p-3 space-y-1 dark:border-slate-700">
                <div className="font-bold text-navy-900 dark:text-white">{fm.title}</div>
                <div className="rounded bg-[#eff2f5] px-2.5 py-1.5 font-mono text-[11px] font-bold text-petrol-800 dark:bg-[#112035] dark:text-petrol-300">
                  {fm.formula}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">{fm.note}</p>
              </div>
            ))}
          </div>

          {/* Common Mistakes */}
          <div className="space-y-2">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" /> Lỗi hay gặp ngoài thực tế
            </div>
            <ul className="space-y-1.5">
              {(activeNode?.commonMistakes || scenario?.nodes[0]?.commonMistakes || [
                'Đọc lướt yêu cầu khách hàng dẫn đến nhầm Net Weight vs Gross Weight.',
                'Quên đối chiếu thời gian Cut-off và hiệu lực điều khoản L/C.',
              ]).map((m) => (
                <li
                  key={m}
                  className="rounded-md border border-rose-200 bg-rose-50/60 px-3 py-2 text-[11px] text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200"
                >
                  • {m}
                </li>
              ))}
            </ul>
          </div>

          {/* Anti-spoiler Notice */}
          <div className="rounded-md border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
            Cố vấn chỉ nhắc nguyên lý &amp; công thức áp dụng — không tiết lộ con số đáp án bài đang chấm để bạn tự rèn tư duy.
          </div>
        </div>

        {/* Footer Links */}
        <div className="border-t border-[#dce2ea] p-4 space-y-2 shrink-0 dark:border-slate-800">
          {lessonSlug && (
            <Link
              href={`/lessons/${lessonSlug}?returnTo=${encodeURIComponent(returnPath)}`}
              className="btn-primary w-full text-xs py-2"
            >
              <BookOpen className="h-3.5 w-3.5" /> Mở bài lý thuyết gốc
            </Link>
          )}
          <Link href="/assistant" className="btn-secondary w-full text-xs py-2">
            <Bot className="h-3.5 w-3.5 text-petrol-600" /> Hỏi sâu hơn với Trợ lý LogiAI
          </Link>
        </div>
      </aside>
    </div>
  );
}

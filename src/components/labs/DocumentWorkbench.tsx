'use client';

import React, { useState } from 'react';
import {
  FileText,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertTriangle,
  ShieldAlert,
  Plane,
  Ship,
  Award,
  Package,
} from 'lucide-react';
import type { LabFieldRule, LabGradeOutput } from '@/lib/lab-grader';
import type { FieldHelpGuide } from '@/lib/simulation-types';
import { cn } from '@/lib/utils';

interface DocumentWorkbenchProps {
  labType: string;
  labCode: string;
  fields: LabFieldRule[];
  activeSection: string;
  answers: Record<string, string>;
  onChange: (key: string, val: string) => void;
  optionChoices: Record<string, string[]>;
  fieldHelps?: Record<string, FieldHelpGuide>;
  grade: LabGradeOutput | null;
}

function EmbeddedField({
  field,
  value,
  onChange,
  choices,
  help,
  result,
  compact = false,
}: {
  field: LabFieldRule;
  value: string;
  onChange: (val: string) => void;
  choices?: string[];
  help?: FieldHelpGuide;
  result?: LabGradeOutput['fieldResults'][number];
  compact?: boolean;
}) {
  const [openHelp, setOpenHelp] = useState(false);
  const borderCls = !result
    ? 'border-petrol-300 focus-within:border-petrol-600 bg-petrol-50/35 dark:bg-petrol-950/20 dark:border-petrol-800'
    : result.status === 'correct'
      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/25'
      : 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/25';

  return (
    <div className={cn('rounded-md border p-2.5 space-y-1.5 transition', borderCls, compact && 'p-2')}>
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold text-navy-900 dark:text-slate-100 flex items-center gap-1 leading-tight">
          <span>{field.labelVi}</span>
          {help && (
            <button
              type="button"
              onClick={() => setOpenHelp((v) => !v)}
              title="Giải thích nghiệp vụ ô này"
              className="text-petrol-600 hover:text-petrol-700 shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <span className="font-mono text-[9px] font-semibold text-slate-500 shrink-0">{field.weight}đ</span>
      </div>

      {openHelp && help && (
        <div className="rounded bg-white/95 border border-petrol-200 p-2 text-[10px] space-y-0.5 text-slate-700 dark:bg-[#0c1726] dark:border-petrol-800 dark:text-slate-200">
          <div><strong>Mục đích:</strong> {help.purpose}</div>
          <div><strong>Lưu ý:</strong> {help.commonMistake}</div>
          <div className="text-petrol-700 dark:text-petrol-300"><strong>Chứng từ:</strong> {help.linkedDoc}</div>
        </div>
      )}

      {choices ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-navy-900 focus:border-petrol-600 focus:outline-none dark:border-slate-700 dark:bg-[#0a1628] dark:text-white"
        >
          <option value="">-- Chọn giá trị --</option>
          {choices.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      ) : (
        <input
          type={field.matchType === 'numeric' ? 'number' : 'text'}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.hintVi}
          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-semibold text-navy-900 focus:border-petrol-600 focus:outline-none dark:border-slate-700 dark:bg-[#0a1628] dark:text-white"
        />
      )}

      {result && (
        <div className={cn('flex items-start gap-1.5 text-[11px] font-medium pt-0.5', result.status === 'correct' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300')}>
          {result.status === 'correct' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          )}
          <span>{result.messageVi}</span>
        </div>
      )}
    </div>
  );
}

export function DocumentWorkbench({
  labType,
  labCode,
  fields,
  activeSection,
  answers,
  onChange,
  optionChoices,
  fieldHelps,
  grade,
}: DocumentWorkbenchProps) {
  const fieldByKey = new Map(fields.map((f) => [f.key, f]));
  const resultByKey = new Map(grade?.fieldResults.map((r) => [r.key, r]) || []);

  const renderField = (key: string, compact = false) => {
    const f = fieldByKey.get(key);
    if (!f) return null;
    return (
      <EmbeddedField
        key={key}
        field={f}
        value={answers[key] || ''}
        onChange={(v) => onChange(key, v)}
        choices={f.matchType === 'option' ? optionChoices[key] : undefined}
        help={fieldHelps?.[key]}
        result={resultByKey.get(key)}
        compact={compact}
      />
    );
  };

  // ========================================================
  // 1. EXPORT DOCUMENTATION WORKBENCH (LAB-DOC-01)
  // ========================================================
  if (labType === 'DOCUMENTATION') {
    const nw = Number(answers.pl_net_weight || 0);
    const gw = Number(answers.pl_gross_weight || 0);
    const weightWarning = nw > 0 && gw > 0 && gw <= nw;

    if (activeSection === 'Commercial Invoice') {
      return (
        <div className="rounded-lg border-2 border-slate-300 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#0d1929]">
          <div className="bg-[#0a1628] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] tracking-widest text-petrol-300 uppercase">Authentic Document View</div>
              <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
                <FileText className="h-4 w-4 text-petrol-400" /> COMMERCIAL INVOICE
              </h3>
            </div>
            <div className="text-right font-mono text-[10px] text-slate-300">
              <div>NO: <strong className="text-white">INV-MC-2027-0618</strong></div>
              <div>DATE: 18/06/2027</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4 text-xs">
            <div className="grid sm:grid-cols-2 gap-3 border border-slate-200 rounded-md overflow-hidden dark:border-slate-700">
              <div className="p-3 bg-slate-50/70 dark:bg-[#112035] border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-700">
                <div className="font-mono text-[9px] uppercase text-slate-500">1. Seller / Exporter (Shipper)</div>
                <div className="font-bold text-navy-900 dark:text-white mt-0.5">MEKONG COFFEE EXPORT CO., LTD.</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">Cat Lai Industrial Zone, Ho Chi Minh City, Vietnam</div>
              </div>
              <div className="p-3 bg-slate-50/70 dark:bg-[#112035]">
                <div className="font-mono text-[9px] uppercase text-slate-500">2. Consignee (Per L/C)</div>
                <div className="font-bold text-navy-900 dark:text-white mt-0.5">TO ORDER OF DEUTSCHE HANDELSBANK AG</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">Hamburg, Germany · Irrevocable L/C</div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-md p-3 dark:border-slate-700">
                <div className="font-mono text-[9px] uppercase text-slate-500 mb-1">3. Route</div>
                <div className="font-mono font-semibold text-navy-900 dark:text-white">POL: Cat Lai (VNSGN) → POD: Hamburg (DEHAM)</div>
              </div>
              <div>{renderField('ci_incoterm')}</div>
            </div>

            <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-slate-100 dark:bg-[#112035] font-mono text-[10px] uppercase text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="p-2.5">Description of Goods</th>
                    <th className="p-2.5">HS Code</th>
                    <th className="p-2.5 text-right">Qty / Pkg</th>
                    <th className="p-2.5 text-right">Unit Price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200 dark:border-slate-700">
                    <td className="p-2.5 font-semibold text-navy-900 dark:text-white">
                      Vietnam Robusta Coffee Beans Grade 2
                      <div className="text-[10px] font-normal text-slate-500">60 kg Net / 1 kg Jute Bag Tare</div>
                    </td>
                    <td className="p-2.5 font-mono">0901.11.90</td>
                    <td className="p-2.5 text-right font-mono">300 Jute Bags</td>
                    <td className="p-2.5 text-right font-mono">USD 4.20 / kg (Net)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2 border-t-2 border-slate-200 dark:border-slate-700">
              <div className="text-[11px] text-slate-500 max-w-xs">
                * Kiểm tra kỹ cơ sở tính tiền hàng trên hợp đồng trước khi điền tổng trị giá hóa đơn.
              </div>
              <div className="sm:w-72">{renderField('ci_total_value')}</div>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'Packing List') {
      return (
        <div className="rounded-lg border-2 border-slate-300 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#0d1929]">
          <div className="bg-[#0a1628] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] tracking-widest text-teal-300 uppercase">Authentic Document View</div>
              <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
                <Package className="h-4 w-4 text-teal-400" /> PACKING LIST
              </h3>
            </div>
            <div className="text-right font-mono text-[10px] text-slate-300">
              <div>NO: <strong className="text-white">PKL-MC-2027-0618</strong></div>
              <div>CONT: MSCU4829105 / SEAL: VN882311</div>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4 text-xs">
            <div className="grid sm:grid-cols-3 gap-2.5 text-[11px]">
              <div className="panel-inset p-2.5">
                <div className="font-mono text-[9px] uppercase text-slate-400">Container</div>
                <div className="font-mono font-bold">1 × 20&apos;GP · MSCU4829105</div>
              </div>
              <div className="panel-inset p-2.5">
                <div className="font-mono text-[9px] uppercase text-slate-400">Tare Weight (Vỏ cont)</div>
                <div className="font-mono font-bold">2,200 kg</div>
              </div>
              <div className="panel-inset p-2.5">
                <div className="font-mono text-[9px] uppercase text-slate-400">Packaging</div>
                <div className="font-semibold">300 Jute Bags (1 kg/bag)</div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {renderField('pl_net_weight')}
              {renderField('pl_gross_weight')}
            </div>

            {weightWarning && (
              <div className="flex items-center gap-2 rounded-md border border-amber-400 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/35 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span><strong>Cảnh báo Soát lỗi chéo:</strong> Gross Weight ({gw} kg) đang nhỏ hơn hoặc bằng Net Weight ({nw} kg). Kiểm tra lại vỏ bao bì!</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeSection === 'SI & Draft B/L') {
      return (
        <div className="rounded-lg border-2 border-slate-300 bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#0d1929]">
          <div className="bg-[#0a1628] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] tracking-widest text-sky-300 uppercase">Ocean Transport Document</div>
              <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
                <Ship className="h-4 w-4 text-sky-400" /> SHIPPING INSTRUCTION &amp; DRAFT BILL OF LADING
              </h3>
            </div>
            <span className="rounded border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
              DRAFT — NON NEGOTIABLE
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-3 text-xs">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-md p-2.5 dark:border-slate-700">
                <div className="font-mono text-[9px] uppercase text-slate-500">Shipper</div>
                <div className="font-bold">MEKONG COFFEE EXPORT CO., LTD.</div>
              </div>
              <div className="border border-slate-200 rounded-md p-2.5 dark:border-slate-700">
                <div className="font-mono text-[9px] uppercase text-slate-500">Consignee</div>
                <div className="font-bold">TO ORDER OF DEUTSCHE HANDELSBANK AG</div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {renderField('bl_pol_pod')}
              {renderField('bl_freight_term')}
            </div>

            <div className="rounded-md border border-dashed border-petrol-400 bg-petrol-50/30 p-3 dark:bg-petrol-950/20">
              <div className="font-mono text-[10px] font-bold text-petrol-800 dark:text-petrol-300 mb-2">
                SOLAS Reg. VI/2 — Verified Gross Mass (VGM) Certification Box
              </div>
              {renderField('bl_vgm')}
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'C/O & EVFTA') {
      return (
        <div className="rounded-lg border-2 border-indigo-300 bg-white shadow-sm overflow-hidden dark:border-indigo-800 dark:bg-[#0d1929]">
          <div className="bg-indigo-950 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] tracking-widest text-indigo-300 uppercase">Preferential Origin Certificate</div>
              <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-300" /> CERTIFICATE OF ORIGIN (C/O)
              </h3>
            </div>
            <span className="font-mono text-[10px] text-indigo-200">EU EVFTA ROUTE</span>
          </div>
          <div className="p-4 sm:p-5 space-y-3 text-xs">
            <div className="grid sm:grid-cols-2 gap-3 text-[11px]">
              <div className="panel-inset p-2.5">
                <div className="font-mono text-[9px] uppercase text-slate-400">Exporting Country</div>
                <div className="font-bold">VIETNAM</div>
              </div>
              <div className="panel-inset p-2.5">
                <div className="font-mono text-[9px] uppercase text-slate-400">Destination Country</div>
                <div className="font-bold">GERMANY (EUROPEAN UNION)</div>
              </div>
            </div>
            {renderField('co_form')}
          </div>
        </div>
      );
    }
  }

  // ========================================================
  // 2. CUSTOMS DECLARATION WORKBENCH (LAB-CUS-01)
  // ========================================================
  if (labType === 'CUSTOMS') {
    const secFields = fields.filter((f) => (f.section || 'General') === activeSection);
    return (
      <div className="relative rounded-lg border-2 border-violet-300 bg-white shadow-sm overflow-hidden dark:border-violet-800 dark:bg-[#0d1929]">
        <div className="bg-violet-950 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] tracking-widest text-violet-300 uppercase">
              VNACCS/VCIS Training Form · Simulated Only
            </div>
            <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-300" /> TỜ KHAI HÀNG HÓA NHẬP KHẨU (MÔ PHỎNG)
            </h3>
          </div>
          <span className="rounded border border-amber-400 bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
            KHÔNG NỘP THẬT
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-3 text-xs">
          <div className="grid sm:grid-cols-3 gap-2.5 text-[11px]">
            <div className="panel-inset p-2">
              <div className="font-mono text-[9px] uppercase text-slate-400">Mã HS tham khảo</div>
              <div className="font-mono font-bold">8413.70.xx (Bơm ly tâm)</div>
            </div>
            <div className="panel-inset p-2">
              <div className="font-mono text-[9px] uppercase text-slate-400">Điều kiện giao hàng</div>
              <div className="font-mono font-bold">FOB Osaka · $20,000</div>
            </div>
            <div className="panel-inset p-2">
              <div className="font-mono text-[9px] uppercase text-slate-400">Tỷ giá giả lập</div>
              <div className="font-mono font-bold">25,000 VND / USD</div>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
            <div className="font-mono text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
              Mục đang khai báo: {activeSection}
            </div>
            {secFields.map((f) => renderField(f.key))}
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // 3. AIR WAYBILL WORKBENCH (LAB-AIR-01)
  // ========================================================
  if (labType === 'AIR_OPS') {
    const secFields = fields.filter((f) => (f.section || 'General') === activeSection);
    return (
      <div className="rounded-lg border-2 border-sky-300 bg-white shadow-sm overflow-hidden dark:border-sky-800 dark:bg-[#0d1929]">
        <div className="bg-[#0a1628] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] tracking-widest text-sky-300 uppercase">IATA Standard Air Cargo Sheet</div>
            <h3 className="text-sm font-extrabold tracking-wide flex items-center gap-2">
              <Plane className="h-4 w-4 text-sky-400" /> AIR WAYBILL (AWB) &amp; DGR WORKSHEET
            </h3>
          </div>
          <span className="font-mono text-[11px] font-bold text-sky-200">SGN → FRA · UN3480</span>
        </div>
        <div className="p-4 sm:p-5 space-y-3 text-xs">
          <div className="grid sm:grid-cols-2 gap-2.5 text-[11px]">
            <div className="panel-inset p-2.5">
              <div className="font-mono text-[9px] uppercase text-slate-400">Pieces &amp; Dimensions</div>
              <div className="font-mono font-bold">6 cartons × (40 × 40 × 40 cm)</div>
            </div>
            <div className="panel-inset p-2.5">
              <div className="font-mono text-[9px] uppercase text-slate-400">Rate Table (Airline)</div>
              <div className="font-mono font-bold">N: $5.40 | +45: $4.20 | +100: $3.50</div>
            </div>
          </div>
          <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-700">
            {secFields.map((f) => renderField(f.key))}
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // 4. DEFAULT AUTHENTIC OPERATIONS SHEET (All other labs)
  // ========================================================
  const secFields = fields.filter((f) => (f.section || 'General') === activeSection);
  return (
    <div className="rounded-lg border-2 border-[#cbd5e1] bg-white shadow-sm overflow-hidden dark:border-slate-700 dark:bg-[#0d1929]">
      <div className="bg-[#0a1628] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-petrol-400" />
          <div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-petrol-300">Operations Worksheet · {labCode}</div>
            <div className="text-sm font-bold">{activeSection}</div>
          </div>
        </div>
        <span className="font-mono text-[10px] text-slate-300">
          {secFields.length} trường nghiệp vụ
        </span>
      </div>
      <div className="p-4 sm:p-5 space-y-3">
        {secFields.map((f) => renderField(f.key))}
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { EOQCostChart } from '@/components/charts/AnalyticsCharts';

export function LogisticsDiagram({
  type,
  title,
  caption,
}: {
  type: string;
  title: string;
  caption: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-[#1e314b] dark:bg-[#081529]">
      <div className="text-xs font-bold text-navy-900 dark:text-white mb-3">{title}</div>

      {type === 'INCOTERMS_MATRIX' && (
        <div className="overflow-x-auto">
          <div className="min-w-[560px] space-y-1.5 font-mono text-[11px]">
            <div className="grid grid-cols-12 text-[10px] text-slate-500 font-sans font-semibold pb-1">
              <div className="col-span-2">Điều kiện</div>
              <div className="col-span-2 text-center">Kho xuất</div>
              <div className="col-span-2 text-center">Nội địa xuất</div>
              <div className="col-span-2 text-center">Cước chính</div>
              <div className="col-span-2 text-center">Bảo hiểm</div>
              <div className="col-span-2 text-center">Thông quan nhập</div>
            </div>
            {[
              { code: 'EXW', mode: 'Any', cost: 1, risk: 1 },
              { code: 'FCA', mode: 'Any', cost: 2, risk: 2 },
              { code: 'FOB', mode: 'Sea', cost: 2.5, risk: 2.5 },
              { code: 'CFR', mode: 'Sea', cost: 3.5, risk: 2.5 },
              { code: 'CIF (ICC C)', mode: 'Sea', cost: 4, risk: 2.5 },
              { code: 'CIP (ICC A)', mode: 'Any', cost: 4, risk: 2 },
              { code: 'DPU (Unload)', mode: 'Any', cost: 4.5, risk: 4.5 },
              { code: 'DDP', mode: 'Any', cost: 5, risk: 5 },
            ].map((row) => (
              <div key={row.code} className="grid grid-cols-12 items-center gap-1">
                <div className="col-span-2 font-bold text-navy-900 dark:text-white flex items-center gap-1">
                  <span>{row.code}</span>
                </div>
                <div className="col-span-10 relative h-5 rounded bg-slate-200 dark:bg-navy-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-600/80 rounded-l"
                    style={{ width: `${(row.cost / 5) * 100}%` }}
                    title="Chi phí người bán"
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-signal-500"
                    style={{ left: `calc(${(row.risk / 5) * 100}% - 3px)` }}
                    title="Điểm chuyển rủi ro"
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center gap-4 pt-2 text-[10px] font-sans text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2.5 w-4 rounded bg-teal-600 inline-block" /> Chi phí Người bán</span>
              <span className="flex items-center gap-1"><span className="h-3 w-1.5 bg-signal-500 inline-block" /> Điểm chuyển Rủi ro</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-4 rounded bg-slate-300 dark:bg-navy-700 inline-block" /> Trách nhiệm Người mua</span>
            </div>
          </div>
        </div>
      )}

      {type === 'SHIPMENT_FLOW' && (
        <div className="overflow-x-auto">
          <div className="min-w-[540px] flex items-center justify-between gap-2 py-2">
            {[
              { code: '01', label: 'Shipper / RFQ', sub: 'Booking & Cargo', color: 'bg-navy-900 text-white' },
              { code: '02', label: 'Origin CY / CFS', sub: 'VGM & Cut-off', color: 'bg-teal-700 text-white' },
              { code: '03', label: 'Export Customs', sub: 'VNACCS · C/O', color: 'bg-signal-600 text-white' },
              { code: '04', label: 'Main Carriage', sub: 'Ocean B/L · AWB', color: 'bg-sky-700 text-white' },
              { code: '05', label: 'POD & D/O', sub: 'Arrival Notice', color: 'bg-emerald-700 text-white' },
            ].map((node, idx, arr) => (
              <React.Fragment key={node.code}>
                <div className={`flex-1 rounded-lg px-2.5 py-2.5 text-center shadow-sm ${node.color}`}>
                  <div className="font-mono text-[10px] opacity-80">STEP {node.code}</div>
                  <div className="text-[11px] font-bold mt-0.5">{node.label}</div>
                  <div className="text-[10px] opacity-90">{node.sub}</div>
                </div>
                {idx < arr.length - 1 && (
                  <div className="text-slate-400 font-bold text-sm">→</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {type === 'CONTAINER_SPECS' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { name: "20'GP", dims: '5.89 × 2.35 × 2.39m', cbm: '~28–33 CBM', max: '28.2 MT', pct: 45 },
            { name: "40'GP", dims: '12.03 × 2.35 × 2.39m', cbm: '~58–67 CBM', max: '26.6 MT', pct: 80 },
            { name: "40'HC", dims: '12.03 × 2.35 × 2.69m', cbm: '~68–76 CBM', max: '26.4 MT', pct: 100 },
            { name: "40'RF", dims: '11.58 × 2.29 × 2.54m', cbm: '~58–67 CBM', max: '27.7 MT', pct: 82 },
          ].map((c) => (
            <div key={c.name} className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-[#233951] dark:bg-[#0b192e]">
              <div className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">{c.name}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{c.dims}</div>
              <div className="mt-2 h-2 rounded bg-slate-100 dark:bg-navy-800 overflow-hidden">
                <div className="h-full bg-teal-600 rounded" style={{ width: `${c.pct}%` }} />
              </div>
              <div className="mt-1.5 text-[11px] font-semibold text-navy-900 dark:text-white">{c.cbm}</div>
              <div className="text-[10px] text-slate-500">Payload max: {c.max}</div>
            </div>
          ))}
        </div>
      )}

      {type === 'AIR_WEIGHT' && (
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 p-3 dark:border-indigo-700/40 dark:bg-indigo-900/20">
            <div className="font-bold text-indigo-800 dark:text-indigo-200">Gross Weight (GW)</div>
            <div className="font-mono text-lg font-extrabold mt-1">Cân thực tế (kg)</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Tổng khối lượng hàng hóa + bao bì/pallet
            </div>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 dark:border-teal-700/40 dark:bg-teal-900/20">
            <div className="font-bold text-teal-800 dark:text-teal-200">Volumetric Weight (VW)</div>
            <div className="font-mono text-lg font-extrabold mt-1">(L × W × H cm) ÷ 6,000</div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
              Chuẩn IATA Cargo (1 CBM ≈ 166.67 kg) · Express ÷ 5,000
            </div>
          </div>
        </div>
      )}

      {type === 'CUSTOMS_LANES' && (
        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-700/50 dark:bg-emerald-900/20">
            <div className="font-bold text-emerald-800 dark:text-emerald-300">LUỒNG XANH (Green)</div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-200 mt-1">
              Miễn kiểm tra chi tiết hồ sơ và miễn kiểm tra thực tế hàng hóa. Nộp thuế → Thông quan.
            </p>
          </div>
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700/50 dark:bg-amber-900/20">
            <div className="font-bold text-amber-800 dark:text-amber-300">LUỒNG VÀNG (Yellow)</div>
            <p className="text-[11px] text-amber-700 dark:text-amber-200 mt-1">
              Kiểm tra chi tiết bộ chứng từ điện tử/giấy (Invoice, P/L, B/L, C/O, giấy phép chuyên ngành).
            </p>
          </div>
          <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 dark:border-rose-700/50 dark:bg-rose-900/20">
            <div className="font-bold text-rose-800 dark:text-rose-300">LUỒNG ĐỎ (Red)</div>
            <p className="text-[11px] text-rose-700 dark:text-rose-200 mt-1">
              Kiểm tra chi tiết hồ sơ VÀ kiểm hóa thực tế hàng hóa tại bãi/cửa khẩu trước khi thông quan.
            </p>
          </div>
        </div>
      )}

      {type === 'WAREHOUSE_FLOW' && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[11px]">
          {['1. Receiving', '2. Put-away', '3. Storage (ABC)', '4. Picking (FEFO)', '5. Packing', '6. Dispatch'].map((s, idx) => (
            <div key={s} className={`rounded-lg p-2.5 font-semibold border ${idx === 3 ? 'bg-signal-50 border-signal-300 text-signal-800 dark:bg-signal-900/30 dark:text-signal-200' : 'bg-white border-slate-200 text-navy-800 dark:bg-[#0b192e] dark:border-[#233951] dark:text-slate-100'}`}>
              {s}
            </div>
          ))}
        </div>
      )}

      {type === 'EOQ_CURVE' && (
        <EOQCostChart annualDemand={10000} orderCost={50} holdingCost={4} />
      )}

      <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 italic">{caption}</p>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Calculator, Package, Plane, Box, DollarSign, TrendingUp, Plus, Trash2 } from 'lucide-react';
import {
  calculateAirFreightQuote,
  calculateCBM,
  calculateChargeableWeight,
  calculateContainerLoading,
  calculateLandedCost,
  calculateSCMFormulas,
  CONTAINER_SPECS,
  type CargoLineItem,
  type ContainerTypeKey,
  type TransportCalcMode,
} from '@/lib/calculators';
import { EOQCostChart } from '@/components/charts/AnalyticsCharts';

type CalcTab = 'CBM' | 'CW' | 'AIR' | 'CONTAINER' | 'LANDED' | 'SCM';

export function ToolsClient() {
  const [tab, setTab] = useState<CalcTab>('CBM');

  // Shared cargo lines for CBM & Chargeable Weight
  const [items, setItems] = useState<CargoLineItem[]>([
    { id: '1', description: 'Thùng carton linh kiện A', lengthCm: 60, widthCm: 40, heightCm: 50, weightKg: 22, quantity: 120 },
  ]);
  const [cwMode, setCwMode] = useState<TransportCalcMode>('AIR');

  // Air Freight Quote
  const [airCw, setAirCw] = useState(42);
  const [fscPerKg, setFscPerKg] = useState(0.65);

  // Container Loader
  const [cLen, setCLen] = useState(60);
  const [cWid, setCWid] = useState(40);
  const [cHei, setCHei] = useState(40);
  const [cWt, setCWt] = useState(18);
  const [cQty, setCQty] = useState(450);
  const [cType, setCType] = useState<ContainerTypeKey>("40'HC");

  // Landed Cost
  const [lcGoods, setLcGoods] = useState(20000);
  const [lcQty, setLcQty] = useState(20);
  const [lcOrigin, setLcOrigin] = useState(400);
  const [lcFreight, setLcFreight] = useState(1500);
  const [lcInsRate, setLcInsRate] = useState(0.35);
  const [lcDuty, setLcDuty] = useState(5);
  const [lcExcise, setLcExcise] = useState(0);
  const [lcVat, setLcVat] = useState(10);
  const [lcDest, setLcDest] = useState(350);

  // SCM Planning
  const [scmD, setScmD] = useState(10000);
  const [scmS, setScmS] = useState(50);
  const [scmH, setScmH] = useState(4);
  const [scmd, setScmd] = useState(40);
  const [scmL, setScmL] = useState(9);
  const [scmStd, setScmStd] = useState(8);
  const [scmZ, setScmZ] = useState(1.65);

  const cbmRes = calculateCBM(items);
  const cwRes = calculateChargeableWeight(items, cwMode);
  const airRes = calculateAirFreightQuote(airCw, undefined, { fscPerKg });
  const loadRes = calculateContainerLoading(cLen, cWid, cHei, cWt, cQty, cType);
  const landedRes = calculateLandedCost({
    goodsValueUsd: lcGoods,
    quantity: lcQty,
    originInlandUsd: lcOrigin,
    mainFreightUsd: lcFreight,
    insuranceRatePct: lcInsRate,
    importDutyPct: lcDuty,
    exciseTaxPct: lcExcise,
    vatPct: lcVat,
    destinationChargesUsd: lcDest,
  });
  const scmRes = calculateSCMFormulas({
    annualDemand: scmD,
    orderCost: scmS,
    holdingCostPerUnit: scmH,
    avgDailyDemand: scmd,
    leadTimeDays: scmL,
    demandStdDevDaily: scmStd,
    zScore: scmZ,
  });

  const tabs: Array<{ id: CalcTab; label: string; icon: React.ElementType }> = [
    { id: 'CBM', label: '1. CBM Calculator', icon: Box },
    { id: 'CW', label: '2. Chargeable Weight', icon: Calculator },
    { id: 'AIR', label: '3. Air Freight TACT', icon: Plane },
    { id: 'CONTAINER', label: '4. Container Loading', icon: Package },
    { id: 'LANDED', label: '5. Landed Cost & Tax', icon: DollarSign },
    { id: 'SCM', label: '6. EOQ / SS / ROP', icon: TrendingUp },
  ];

  function updateItem(idx: number, field: keyof CargoLineItem, val: string) {
    setItems((prev) =>
      prev.map((it, i) =>
        i === idx
          ? { ...it, [field]: field === 'description' ? val : Number(val) || 0 }
          : it
      )
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          Bộ 6 Công cụ Tính toán Nghiệp vụ Logistics
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Mỗi kết quả đều hiển thị rõ công thức toán học và giải thích từng bước tính theo chuẩn quốc tế (IATA, IMO, ASCM, ICC).
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-teal-600 dark:border-teal-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 dark:bg-[#0b192e] dark:text-slate-200 dark:border-[#233951]'
              }`}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Calculator Body */}
      {(tab === 'CBM' || tab === 'CW') && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 card-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">Danh sách kiện hàng (cm &amp; kg)</h2>
              <button
                onClick={() =>
                  setItems((prev) => [
                    ...prev,
                    { id: Date.now().toString(), description: `Kiện hàng #${prev.length + 1}`, lengthCm: 50, widthCm: 40, heightCm: 40, weightKg: 15, quantity: 20 },
                  ])
                }
                className="btn-secondary py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm dòng
              </button>
            </div>

            {tab === 'CW' && (
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'AIR', label: 'Air Cargo (÷6,000)' },
                  { id: 'COURIER', label: 'Express (÷5,000)' },
                  { id: 'SEA_LCL', label: 'Sea LCL (W/M 1:1000)' },
                  { id: 'ROAD', label: 'Road (1:333 kg)' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setCwMode(m.id as TransportCalcMode)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                      cwMode === m.id ? 'bg-teal-600 text-white border-teal-600' : 'border-slate-200 bg-slate-50 dark:bg-[#11233c] dark:border-[#233951]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {items.map((it, idx) => (
                <div key={it.id} className="rounded-lg border border-slate-200 p-3 dark:border-[#233951] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input value={it.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="input-field py-1 text-xs font-semibold" />
                    {items.length > 1 && (
                      <button onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} className="text-rose-500 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-[11px]">
                    {[
                      { k: 'lengthCm', l: 'Dài (cm)' },
                      { k: 'widthCm', l: 'Rộng (cm)' },
                      { k: 'heightCm', l: 'Cao (cm)' },
                      { k: 'weightKg', l: 'GW/kiện (kg)' },
                      { k: 'quantity', l: 'Số lượng' },
                    ].map((f) => (
                      <div key={f.k}>
                        <label className="text-slate-500">{f.l}</label>
                        <input
                          type="number"
                          min={0}
                          value={it[f.k as keyof CargoLineItem]}
                          onChange={(e) => updateItem(idx, f.k as keyof CargoLineItem, e.target.value)}
                          className="input-field py-1.5 px-2 font-mono text-xs mt-0.5"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">
              {tab === 'CBM' ? 'Kết quả Thể tích CBM & Đề xuất Container' : `Kết quả Chargeable Weight (${cwRes.divisorLabel})`}
            </h2>

            {tab === 'CBM' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 dark:bg-teal-900/25 dark:border-teal-700/40">
                    <div className="text-xs text-teal-700 dark:text-teal-300">Tổng CBM</div>
                    <div className="font-mono text-2xl font-extrabold text-navy-900 dark:text-white">{cbmRes.totalCbm} m³</div>
                  </div>
                  <div className="rounded-xl bg-navy-50 border border-slate-200 p-4 dark:bg-navy-800 dark:border-[#233951]">
                    <div className="text-xs text-slate-600 dark:text-slate-300">Tổng Gross Weight</div>
                    <div className="font-mono text-2xl font-extrabold text-navy-900 dark:text-white">{cbmRes.totalWeightKg} kg</div>
                  </div>
                </div>
                <div className="rounded-xl bg-signal-50 border border-signal-200 p-3.5 dark:bg-signal-900/20 dark:border-signal-700/40">
                  <div className="text-xs font-bold text-signal-800 dark:text-signal-300">
                    Khuyến nghị: {cbmRes.recommendedContainer.type}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 mt-1">{cbmRes.recommendedContainer.reasonVi}</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#081529] font-mono text-[11px] space-y-1">
                  {cbmRes.stepsVi.map((s) => (
                    <div key={s}>▸ {s}</div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                    <div className="text-[10px] text-slate-500">Gross Weight</div>
                    <div className="font-mono text-base font-bold">{cwRes.grossWeightKg} kg</div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                    <div className="text-[10px] text-slate-500">Volumetric</div>
                    <div className="font-mono text-base font-bold">{cwRes.volumetricWeightKg} kg</div>
                  </div>
                  <div className="rounded-lg bg-teal-600 text-white p-3">
                    <div className="text-[10px] opacity-85">Chargeable</div>
                    <div className="font-mono text-base font-extrabold">{cwRes.chargeableValue} {cwRes.mode === 'SEA_LCL' ? 'RT' : 'kg'}</div>
                  </div>
                </div>
                <div className="rounded-lg border border-teal-200 bg-teal-50/50 p-3 font-mono text-[11px] dark:bg-teal-900/20 dark:border-teal-700/40">
                  <strong>Công thức:</strong> {cwRes.formulaVi}
                </div>
                <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#081529] text-xs space-y-1.5">
                  {cwRes.stepsVi.map((s) => (
                    <div key={s}>▸ {s}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'AIR' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">Tính cước Hàng không &amp; Phát hiện Breakpoint IATA TACT</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold">Chargeable Weight (kg)</label>
                <input type="number" min={1} value={airCw} onChange={(e) => setAirCw(Number(e.target.value) || 1)} className="input-field font-mono mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold">Phụ phí nhiên liệu FSC ($/kg)</label>
                <input type="number" step="0.05" min={0} value={fscPerKg} onChange={(e) => setFscPerKg(Number(e.target.value) || 0)} className="input-field font-mono mt-1" />
              </div>
            </div>
            <div className="text-xs text-slate-500">
              Thử nhập <strong>42 kg</strong> hoặc <strong>90 kg</strong> để xem hệ thống tự động so sánh và chọn mức Breakpoint rẻ hơn theo chuẩn IATA!
            </div>
          </div>
          <div className="lg:col-span-6 card-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Bậc cước tối ưu</span>
              <span className={`badge ${airRes.breakpointSaved ? 'bg-emerald-100 text-emerald-800' : 'bg-navy-100 text-navy-800'}`}>
                {airRes.appliedTier}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                <div className="text-[10px] text-slate-500">Cước chính</div>
                <div className="font-mono text-lg font-bold">${airRes.baseFreight}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                <div className="text-[10px] text-slate-500">Phụ phí (FSC/SSC/AWB)</div>
                <div className="font-mono text-lg font-bold">${airRes.surchargesTotal}</div>
              </div>
              <div className="rounded-lg bg-teal-600 text-white p-3">
                <div className="text-[10px] opacity-85">Tổng báo giá</div>
                <div className="font-mono text-lg font-extrabold">${airRes.totalUsd}</div>
              </div>
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200">
              {airRes.comparisonNoteVi}
            </div>
          </div>
        </div>
      )}

      {tab === 'CONTAINER' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">Thông số thùng &amp; Loại Container</h2>
            <select value={cType} onChange={(e) => setCType(e.target.value as ContainerTypeKey)} className="input-field">
              {Object.entries(CONTAINER_SPECS).map(([k, v]) => (
                <option key={k} value={k}>{k} — {v.label}</option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div><label>Dài (cm)</label><input type="number" value={cLen} onChange={(e) => setCLen(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
              <div><label>Rộng (cm)</label><input type="number" value={cWid} onChange={(e) => setCWid(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
              <div><label>Cao (cm)</label><input type="number" value={cHei} onChange={(e) => setCHei(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
              <div><label>GW/thùng (kg)</label><input type="number" value={cWt} onChange={(e) => setCWt(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
              <div><label>Số lượng cần xếp</label><input type="number" value={cQty} onChange={(e) => setCQty(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
            </div>
          </div>
          <div className="lg:col-span-6 card-surface p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-teal-50 p-3 dark:bg-teal-900/20">
                <div className="text-xs text-teal-700 dark:text-teal-300">Sức chứa tối đa thực tế</div>
                <div className="font-mono text-2xl font-extrabold">{loadRes.effectiveMaxCartons} thùng</div>
                <div className="text-[11px] text-slate-500">Giới hạn bởi: {loadRes.limitingFactor}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                <div className="text-xs text-slate-500">Xếp được / Còn dư</div>
                <div className="font-mono text-2xl font-extrabold">{loadRes.loadedCartons} / {loadRes.remainingCartons}</div>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between mb-1"><span>Tỷ lệ lấp đầy Thể tích</span><span className="font-mono font-bold">{loadRes.volumeUtilPct}%</span></div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden"><div className="h-full bg-teal-600" style={{ width: `${loadRes.volumeUtilPct}%` }} /></div>
              </div>
              <div>
                <div className="flex justify-between mb-1"><span>Tỷ lệ Tải trọng</span><span className="font-mono font-bold">{loadRes.weightUtilPct}%</span></div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden"><div className="h-full bg-signal-500" style={{ width: `${loadRes.weightUtilPct}%` }} /></div>
              </div>
            </div>
            <p className="text-xs font-medium text-navy-800 dark:text-slate-200 bg-slate-50 dark:bg-[#11233c] rounded-lg p-3">{loadRes.fitSummaryVi}</p>
          </div>
        </div>
      )}

      {tab === 'LANDED' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 card-surface p-5 grid grid-cols-2 gap-3 text-xs">
            <div><label>Trị giá hàng (USD)</label><input type="number" value={lcGoods} onChange={(e) => setLcGoods(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Số lượng đơn vị</label><input type="number" value={lcQty} onChange={(e) => setLcQty(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
            <div><label>Nội địa xuất (USD)</label><input type="number" value={lcOrigin} onChange={(e) => setLcOrigin(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Cước chính (USD)</label><input type="number" value={lcFreight} onChange={(e) => setLcFreight(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Tỷ lệ BH (%, 110% CIF)</label><input type="number" step="0.05" value={lcInsRate} onChange={(e) => setLcInsRate(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Thuế NK (%)</label><input type="number" value={lcDuty} onChange={(e) => setLcDuty(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Thuế TTĐB (%)</label><input type="number" value={lcExcise} onChange={(e) => setLcExcise(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Thuế GTGT/VAT (%)</label><input type="number" value={lcVat} onChange={(e) => setLcVat(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div className="col-span-2"><label>Local charges &amp; Trucking đích (USD)</label><input type="number" value={lcDest} onChange={(e) => setLcDest(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
          </div>
          <div className="lg:col-span-6 card-surface p-5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-navy-900 text-white p-3.5">
                <div className="text-[11px] opacity-80">Tổng Landed Cost</div>
                <div className="font-mono text-2xl font-extrabold text-teal-300">${landedRes.totalLandedCostUsd.toLocaleString()}</div>
              </div>
              <div className="rounded-lg bg-teal-50 border border-teal-200 p-3.5 dark:bg-teal-900/20">
                <div className="text-[11px] text-teal-700 dark:text-teal-300">Giá vốn về kho / đơn vị</div>
                <div className="font-mono text-2xl font-extrabold">${landedRes.costPerUnitUsd.toLocaleString()}</div>
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#081529] font-mono text-[11px] space-y-1.5">
              {landedRes.stepsVi.map((s) => (
                <div key={s}>▸ {s}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'SCM' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 card-surface p-5 grid grid-cols-2 gap-3 text-xs">
            <div><label>Nhu cầu năm (D)</label><input type="number" value={scmD} onChange={(e) => setScmD(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Chi phí đặt (S – $)</label><input type="number" value={scmS} onChange={(e) => setScmS(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Chi phí lưu (H – $/đv/năm)</label><input type="number" value={scmH} onChange={(e) => setScmH(Number(e.target.value) || 0.1)} className="input-field font-mono mt-1" /></div>
            <div><label>Nhu cầu ngày (d)</label><input type="number" value={scmd} onChange={(e) => setScmd(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Lead Time L (ngày)</label><input type="number" value={scmL} onChange={(e) => setScmL(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div><label>Độ lệch chuẩn σ_d</label><input type="number" value={scmStd} onChange={(e) => setScmStd(Number(e.target.value) || 0)} className="input-field font-mono mt-1" /></div>
            <div className="col-span-2"><label>Hệ số mức phục vụ Z (95% ≈ 1.65 · 99% ≈ 2.33)</label><input type="number" step="0.01" value={scmZ} onChange={(e) => setScmZ(Number(e.target.value) || 1)} className="input-field font-mono mt-1" /></div>
          </div>
          <div className="lg:col-span-7 card-surface p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-teal-600 text-white p-3">
                <div className="text-[10px] opacity-85">EOQ tối ưu</div>
                <div className="font-mono text-xl font-extrabold">{scmRes.eoq}</div>
              </div>
              <div className="rounded-lg bg-navy-900 text-white p-3">
                <div className="text-[10px] opacity-85">Safety Stock</div>
                <div className="font-mono text-xl font-extrabold">{scmRes.safetyStock}</div>
              </div>
              <div className="rounded-lg bg-signal-600 text-white p-3">
                <div className="text-[10px] opacity-85">Reorder Point</div>
                <div className="font-mono text-xl font-extrabold">{scmRes.reorderPoint}</div>
              </div>
            </div>
            <EOQCostChart annualDemand={scmD} orderCost={scmS} holdingCost={scmH} />
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#081529] font-mono text-[11px] space-y-1">
              {scmRes.stepsVi.map((s) => (
                <div key={s}>▸ {s}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

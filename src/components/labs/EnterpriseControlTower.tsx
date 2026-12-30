'use client';

import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  DollarSign,
  Ship,
  FileText,
  Truck,
  ShieldCheck,
  MapPin,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type DeptId =
  | 'sales'
  | 'pricing'
  | 'ops'
  | 'docs'
  | 'wh'
  | 'customs'
  | 'pod'
  | 'fin';

interface CarrierOption {
  id: string;
  name: string;
  oceanFreight: number;
  etd: string;
  eta: string;
  transitDays: number;
  freeTime: string;
}

const CARRIER_OPTIONS: CarrierOption[] = [
  { id: 'cma', name: 'CMA CGM Direct (Baseline)', oceanFreight: 2400, etd: '24/06/2027', eta: '26/07/2027', transitDays: 32, freeTime: '7+7d' },
  { id: 'maersk', name: 'Maersk Express (Nhanh -3d)', oceanFreight: 2680, etd: '23/06/2027', eta: '22/07/2027', transitDays: 29, freeTime: '10+7d' },
  { id: 'feeder', name: 'MSC Feeder via SIN (+5d)', oceanFreight: 2150, etd: '25/06/2027', eta: '01/08/2027', transitDays: 37, freeTime: '7+7d' },
];

const CONTAINERS = [
  { id: '40HC', label: "40'HC (68 CBM hữu dụng)", tareKg: 3750, surcharge: 0 },
  { id: '40GP', label: "40'GP (58 CBM hữu dụng — CHẬT!)", tareKg: 3600, surcharge: -120 },
];

export interface CapstoneTowerState {
  incoterm: 'CIF' | 'CIP' | 'FOB';
  sellingRate: number;
  carrierId: string;
  containerId: '40HC' | '40GP';
  insuranceClause: 'ICC_C' | 'ICC_A';
  docsChecked: {
    ci: boolean;
    pl: boolean;
    si: boolean;
    bl: boolean;
    ins: boolean;
    co: boolean;
  };
  sealNo: string;
  gatedIn: boolean;
  customsCleared: boolean;
  doReleased: boolean;
}

export const DEFAULT_CAPSTONE_STATE: CapstoneTowerState = {
  incoterm: 'CIF',
  sellingRate: 3850,
  carrierId: 'cma',
  containerId: '40HC',
  insuranceClause: 'ICC_C',
  docsChecked: { ci: true, pl: true, si: false, bl: false, ins: true, co: true },
  sealNo: 'VN-CAP-90218',
  gatedIn: true,
  customsCleared: false,
  doReleased: false,
};

export function EnterpriseControlTower({
  state,
  onChange,
  onAlertsChange,
}: {
  state: CapstoneTowerState;
  onChange: (next: CapstoneTowerState) => void;
  onAlertsChange?: (alertCount: number) => void;
}) {
  const [dept, setDept] = useState<DeptId>('sales');

  const carrier = CARRIER_OPTIONS.find((c) => c.id === state.carrierId) || CARRIER_OPTIONS[0];
  const container = CONTAINERS.find((c) => c.id === state.containerId) || CONTAINERS[0];

  const cargoGwKg = 12000;
  const vgmKg = cargoGwKg + container.tareKg;
  const originLocal = 450;
  const customsCoCost = 120;
  const insuranceCost = state.incoterm === 'FOB' ? 0 : state.insuranceClause === 'ICC_A' ? 135 : 80;
  const oceanFreight = Math.max(0, carrier.oceanFreight + container.surcharge);
  const totalBuyingCost = oceanFreight + originLocal + customsCoCost + insuranceCost;
  const grossProfit = state.sellingRate - totalBuyingCost;
  const marginPct = state.sellingRate > 0 ? (grossProfit / state.sellingRate) * 100 : 0;

  const docsValues = Object.values(state.docsChecked);
  const docPct = Math.round((docsValues.filter(Boolean).length / docsValues.length) * 100);
  const docsReady = docPct === 100;

  const alerts = useMemo(() => {
    const list: string[] = [];
    if (state.containerId === '40GP') list.push('Thể tích hàng 61.5 CBM vượt sức chứa thực tế của 40\'GP (~58 CBM)!');
    if (state.incoterm === 'CIP' && state.insuranceClause === 'ICC_C') {
      list.push('Điều kiện CIP (Incoterms® 2020) yêu cầu tối thiểu ICC (A)!');
    }
    if (!docsReady) list.push(`Bộ chứng từ mới xác thực ${docPct}% — Hải quan tạm khóa thông quan.`);
    if (grossProfit < 250) list.push(`Biên lợi nhuận mỏng (${marginPct.toFixed(1)}%) — cần rà soát lại Selling Rate!`);
    return list;
  }, [state.containerId, state.incoterm, state.insuranceClause, docsReady, docPct, grossProfit, marginPct]);

  React.useEffect(() => {
    if (onAlertsChange) onAlertsChange(alerts.length);
  }, [alerts.length, onAlertsChange]);

  const deptTabs: Array<{ id: DeptId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'sales', label: '1. Sales', icon: Briefcase },
    { id: 'pricing', label: '2. Pricing', icon: DollarSign },
    { id: 'ops', label: '3. Operations', icon: Ship },
    { id: 'wh', label: '4. WH & Truck', icon: Truck },
    { id: 'docs', label: '5. Docs', icon: FileText },
    { id: 'customs', label: '6. Customs', icon: ShieldCheck },
    { id: 'pod', label: '7. Dest Agent', icon: MapPin },
    { id: 'fin', label: '8. Finance', icon: BarChart3 },
  ];

  return (
    <div className="card-surface overflow-hidden">
      {/* Control Tower Live Telemetry Header */}
      <div className="bg-[#0a1628] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-petrol-300">
            Enterprise 3PL Control Tower · Cross-Department Live State
          </div>
          <div className="text-sm font-bold">
            JOB LM-3PL-CAP-2606 · 1×{state.containerId} · VNSGN → NLRTM ({state.incoterm})
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
          <div className="rounded bg-white/10 px-2.5 py-1">
            <span className="text-slate-400 text-[10px] block">ETD / ETA</span>
            <span className="font-bold text-white">{carrier.etd.slice(0, 5)} → {carrier.eta.slice(0, 5)}</span>
          </div>
          <div className="rounded bg-white/10 px-2.5 py-1">
            <span className="text-slate-400 text-[10px] block">DOC VALIDATION</span>
            <span className={cn('font-bold', docsReady ? 'text-emerald-400' : 'text-amber-300')}>{docPct}%</span>
          </div>
            <div className="rounded bg-white/10 px-2.5 py-1">
              <span className="text-slate-400 text-[10px] block">P&amp;L SANDBOX</span>
              <span className={cn('font-bold', grossProfit >= 0 ? 'text-emerald-400' : 'text-rose-400')}>
                {dept === 'fin' ? `$${grossProfit.toLocaleString()} (${marginPct.toFixed(1)}%)` : 'Mở tab 8'}
              </span>
            </div>
          <div className={cn('rounded px-2.5 py-1', alerts.length > 0 ? 'bg-rose-600/80' : 'bg-emerald-600/70')}>
            <span className="text-[10px] block opacity-85">ALERTS</span>
            <span className="font-bold">{alerts.length}</span>
          </div>
        </div>
      </div>

      {/* Live Alerts Strip */}
      {alerts.length > 0 && (
        <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-xs text-amber-900 dark:bg-amber-950/35 dark:border-amber-800/50 dark:text-amber-200 flex flex-wrap gap-x-4 gap-y-1">
          {alerts.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" /> {a}
            </span>
          ))}
        </div>
      )}

      {/* 8-Department Switcher */}
      <div className="flex overflow-x-auto border-b border-[#dce2ea] bg-[#eff2f5] dark:border-slate-800 dark:bg-[#0f1d30]">
        {deptTabs.map((t) => {
          const Icon = t.icon;
          const active = dept === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setDept(t.id)}
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition',
                active
                  ? 'border-petrol-600 bg-white text-petrol-700 dark:bg-[#0c1726] dark:text-petrol-300'
                  : 'border-transparent text-slate-600 hover:text-navy-900 dark:text-slate-300'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Active Department Control Panel */}
      <div className="p-4 text-xs space-y-3">
        {dept === 'sales' && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-bold text-navy-900 dark:text-white block">Selling Rate All-in (USD)</label>
              <input
                type="number"
                value={state.sellingRate}
                onChange={(e) => onChange({ ...state, sellingRate: Number(e.target.value) || 0 })}
                className="input-field font-mono"
              />
              <p className="text-[11px] text-slate-500">Thay đổi giá bán sẽ tự động cập nhật Gross Profit &amp; Margin tại Finance.</p>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-navy-900 dark:text-white block">Điều kiện Incoterms® 2020</label>
              <select
                value={state.incoterm}
                onChange={(e) => onChange({ ...state, incoterm: e.target.value as 'CIF' | 'CIP' | 'FOB' })}
                className="input-field font-mono"
              >
                <option value="CIF">CIF Rotterdam (ICC C tối thiểu)</option>
                <option value="CIP">CIP Rotterdam (ICC A tối thiểu)</option>
                <option value="FOB">FOB Cát Lái (Không mua bảo hiểm)</option>
              </select>
            </div>
          </div>
        )}

        {dept === 'pricing' && (
          <div className="space-y-2.5">
            <div className="font-bold text-navy-900 dark:text-white">Chọn báo giá hãng tàu (tự động đổi Buying Cost &amp; ETD/ETA):</div>
            <div className="grid md:grid-cols-3 gap-2.5">
              {CARRIER_OPTIONS.map((c) => {
                const selected = c.id === state.carrierId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onChange({ ...state, carrierId: c.id })}
                    className={cn(
                      'rounded-md border p-3 text-left transition',
                      selected
                        ? 'border-petrol-600 bg-petrol-50/60 dark:bg-petrol-950/40'
                        : 'border-[#dce2ea] hover:border-petrol-400 dark:border-slate-700'
                    )}
                  >
                    <div className="font-bold text-navy-900 dark:text-white">{c.name}</div>
                    <div className="font-mono text-base font-extrabold text-petrol-700 dark:text-petrol-300 mt-1">
                      ${c.oceanFreight.toLocaleString()}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 mt-1">
                      T/T: {c.transitDays}d · Free: {c.freeTime}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {dept === 'ops' && (
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="font-bold text-navy-900 dark:text-white block">Chọn thiết bị Container</label>
              <select
                value={state.containerId}
                onChange={(e) => onChange({ ...state, containerId: e.target.value as '40HC' | '40GP' })}
                className="input-field font-mono"
              >
                {CONTAINERS.map((c) => (
                  <option key={c.id} value={c.id}>{c.label} · Tare {c.tareKg} kg</option>
                ))}
              </select>
            </div>
            <div className="panel-inset p-3 space-y-1">
              <div className="font-mono text-[10px] uppercase text-slate-500">Gợi ý SOLAS VGM</div>
              <div className="font-mono text-sm font-bold text-navy-900 dark:text-white">
                Cargo GW + Tare {state.containerId} ({container.tareKg.toLocaleString()} kg)
              </div>
              <div className="text-[11px] text-slate-500">
                Hãy tự cộng để điền vào mục <strong>2. Booking &amp; VGM</strong> bên dưới.
              </div>
            </div>
          </div>
        )}

        {dept === 'docs' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-navy-900 dark:text-white">
                Kiểm tra chứng từ (Phải đạt 100% để mở khóa thông quan Hải quan):
              </span>
              <select
                value={state.insuranceClause}
                onChange={(e) => onChange({ ...state, insuranceClause: e.target.value as 'ICC_C' | 'ICC_A' })}
                className="input-field w-auto py-1 text-xs font-mono"
              >
                <option value="ICC_C">Bảo hiểm ICC (C) — $80</option>
                <option value="ICC_A">Bảo hiểm ICC (A) — $135</option>
              </select>
            </div>
            <div className="grid sm:grid-cols-3 gap-2">
              {[
                { key: 'ci', label: 'Commercial Invoice (CIF)' },
                { key: 'pl', label: 'Packing List (1,000 ctns)' },
                { key: 'si', label: 'Shipping Instruction (SI)' },
                { key: 'bl', label: 'Draft B/L (Freight Prepaid)' },
                { key: 'ins', label: 'Marine Insurance Policy' },
                { key: 'co', label: 'C/O Form EUR.1 (EVFTA)' },
              ].map((docItem) => {
                const k = docItem.key as keyof CapstoneTowerState['docsChecked'];
                const checked = state.docsChecked[k];
                return (
                  <label
                    key={k}
                    className={cn(
                      'flex items-center gap-2 rounded-md border p-2.5 cursor-pointer transition',
                      checked
                        ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/30 dark:border-emerald-700'
                        : 'border-[#dce2ea] dark:border-slate-700'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChange({
                          ...state,
                          docsChecked: { ...state.docsChecked, [k]: !checked },
                        })
                      }
                      className="accent-emerald-600"
                    />
                    <span className="font-medium">{docItem.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {dept === 'wh' && (
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="space-y-2">
              <label className="font-bold text-navy-900 dark:text-white block">Số Seal Container</label>
              <input
                value={state.sealNo}
                onChange={(e) => onChange({ ...state, sealNo: e.target.value })}
                className="input-field font-mono"
              />
            </div>
            <label className="flex items-center gap-2.5 rounded-md border border-[#dce2ea] p-3 cursor-pointer dark:border-slate-700">
              <input
                type="checkbox"
                checked={state.gatedIn}
                onChange={() => onChange({ ...state, gatedIn: !state.gatedIn })}
                className="accent-petrol-600"
              />
              <div>
                <div className="font-bold text-navy-900 dark:text-white">Đã hạ bãi CY cảng Cát Lái (EIR Gate-In)</div>
                <div className="text-[11px] text-slate-500">1,000 cartons · Seal: {state.sealNo}</div>
              </div>
            </label>
          </div>
        )}

        {dept === 'customs' && (
          <div className="space-y-2.5">
            {!docsReady ? (
              <div className="flex items-center gap-2 rounded-md border border-rose-300 bg-rose-50 px-3 py-2.5 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Chặn thông quan: Vui lòng hoàn tất xác thực 6/6 chứng từ tại tab <strong>5. Docs</strong> (hiện {docPct}%).</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onChange({ ...state, customsCleared: true })}
                className={cn(
                  'inline-flex items-center gap-2 rounded-md px-4 py-2 font-semibold transition',
                  state.customsCleared
                    ? 'bg-emerald-600 text-white'
                    : 'bg-petrol-600 text-white hover:bg-petrol-700'
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                {state.customsCleared ? 'Đã thông quan xuất khẩu (Mô phỏng)' : 'Kích hoạt Thông quan (VNACCS Sim)'}
              </button>
            )}
          </div>
        )}

        {dept === 'pod' && (
          <div className="flex flex-wrap items-center justify-between gap-3 panel-inset p-3.5">
            <div>
              <div className="font-bold text-navy-900 dark:text-white">Đại lý đích: Rotterdam (NLRTM)</div>
              <div className="text-[11px] text-slate-500">
                ETA dự kiến: <span className="font-mono font-semibold">{carrier.eta}</span> · Free Time: {carrier.freeTime}
              </div>
            </div>
            <button
              type="button"
              disabled={!state.customsCleared}
              onClick={() => onChange({ ...state, doReleased: true })}
              className="btn-primary py-1.5 text-xs"
            >
              {state.doReleased ? 'Đã cấp D/O & POD ✓' : 'Phát hành A/N & D/O'}
            </button>
          </div>
        )}

        {dept === 'fin' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left font-mono tabular-nums">
              <thead className="bg-[#eff2f5] dark:bg-[#112035] text-slate-500 font-sans">
                <tr>
                  <th className="p-2.5">Khoản mục Job P&amp;L</th>
                  <th className="p-2.5 text-right">Số tiền (USD)</th>
                  <th className="p-2.5">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="p-2.5 font-sans font-semibold text-navy-900 dark:text-white">Doanh thu (AR – Selling Rate)</td>
                  <td className="p-2.5 text-right font-bold text-emerald-600">+${state.sellingRate.toLocaleString()}</td>
                  <td className="p-2.5 font-sans text-slate-500">{state.doReleased ? 'Đã thu AR' : 'Phải thu (AR)'}</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans">Ocean Freight ({carrier.name})</td>
                  <td className="p-2.5 text-right text-rose-600">−${oceanFreight.toLocaleString()}</td>
                  <td className="p-2.5 font-sans text-slate-500">Payable (AP)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans">Origin Local Charges &amp; Trucking</td>
                  <td className="p-2.5 text-right text-rose-600">−${originLocal.toLocaleString()}</td>
                  <td className="p-2.5 font-sans text-slate-500">Payable (AP)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans">Customs &amp; C/O EUR.1</td>
                  <td className="p-2.5 text-right text-rose-600">−${customsCoCost.toLocaleString()}</td>
                  <td className="p-2.5 font-sans text-slate-500">Payable (AP)</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-sans">Marine Insurance ({state.incoterm === 'FOB' ? 'N/A' : state.insuranceClause})</td>
                  <td className="p-2.5 text-right text-rose-600">−${insuranceCost.toLocaleString()}</td>
                  <td className="p-2.5 font-sans text-slate-500">Payable (AP)</td>
                </tr>
                <tr className="bg-[#eff2f5] dark:bg-[#112035] font-bold">
                  <td className="p-2.5 font-sans text-navy-900 dark:text-white">LỢI NHUẬN GỘP (Gross Profit = Selling − Buying)</td>
                  <td className={cn('p-2.5 text-right text-sm', grossProfit >= 0 ? 'text-petrol-700 dark:text-petrol-300' : 'text-rose-600')}>
                    ${grossProfit.toLocaleString()} ({marginPct.toFixed(1)}%)
                  </td>
                  <td className="p-2.5 font-sans">{state.doReleased ? 'Closed Job' : 'Open Job'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

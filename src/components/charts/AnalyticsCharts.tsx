'use client';

import React from 'react';

export function CompetencyRadarChart({
  data,
}: {
  data: Array<{ label: string; score: number }>;
}) {
  const w = 380;
  const h = 300;
  const cx = w / 2;
  const cy = h / 2;
  const r = 82;
  const count = Math.max(3, data.length);

  const getPt = (idx: number, val: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const dist = (Math.max(5, Math.min(100, val)) / 100) * r;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: cx + cos * dist,
      y: cy + sin * dist,
      lx: cx + cos * (r + 18),
      ly: cy + sin * (r + 18),
      cos,
    };
  };

  const polygonPoints = data
    .map((d, i) => {
      const p = getPt(i, d.score);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="w-full flex justify-center">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[380px] h-auto">
        {[25, 50, 75, 100].map((lvl) => (
          <polygon
            key={lvl}
            points={data
              .map((_, i) => {
                const p = getPt(i, lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ')}
            fill="none"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-700"
            strokeWidth={1}
          />
        ))}
        {data.map((_, i) => {
          const p = getPt(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="currentColor"
              className="text-slate-200 dark:text-slate-700"
              strokeWidth={1}
            />
          );
        })}
        <polygon
          points={polygonPoints}
          fill="rgba(13, 148, 136, 0.28)"
          stroke="#0d9488"
          strokeWidth={2.5}
        />
        {data.map((d, i) => {
          const p = getPt(i, d.score);
          const anchor = p.cos > 0.25 ? 'start' : p.cos < -0.25 ? 'end' : 'middle';
          return (
            <g key={d.label}>
              <circle cx={p.x} cy={p.y} r={4} fill="#0d9488" />
              <text
                x={p.lx}
                y={p.ly}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-slate-600 dark:fill-slate-300 text-[9.5px] font-semibold"
              >
                {d.label} ({d.score}%)
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ScoreBarChart({
  data,
}: {
  data: Array<{ label: string; value: number; target?: number }>;
}) {
  return (
    <div className="space-y-3">
      {data.map((item) => {
        const color =
          item.value >= 80
            ? 'bg-emerald-500'
            : item.value >= 65
              ? 'bg-teal-500'
              : item.value >= 45
                ? 'bg-amber-500'
                : 'bg-rose-500';
        return (
          <div key={item.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-navy-800 dark:text-slate-200 truncate pr-2">{item.label}</span>
              <span className="font-mono font-bold text-navy-900 dark:text-white">{item.value}%</span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-100 dark:bg-navy-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${color}`}
                style={{ width: `${Math.min(100, Math.max(0, item.value))}%` }}
              />
              {typeof item.target === 'number' && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-navy-900 dark:bg-white"
                  style={{ left: `${item.target}%` }}
                  title={`Ngưỡng đạt ${item.target}%`}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StudyTrendChart({
  points,
}: {
  points: Array<{ label: string; score: number }>;
}) {
  const safePts = points.length > 0 ? points : [{ label: 'Khởi đầu', score: 0 }];
  const w = 460;
  const h = 150;
  const padX = 36;
  const padY = 22;
  const stepX = safePts.length > 1 ? (w - padX * 2) / (safePts.length - 1) : 0;

  const coords = safePts.map((p, i) => ({
    x: safePts.length > 1 ? padX + i * stepX : w / 2,
    y: h - padY - (Math.min(100, Math.max(0, p.score)) / 100) * (h - padY * 2),
    ...p,
  }));

  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaD =
    coords.length > 1
      ? `${pathD} L ${coords[coords.length - 1].x} ${h - padY} L ${coords[0].x} ${h - padY} Z`
      : '';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      {[0, 50, 70, 100].map((v) => {
        const y = h - padY - (v / 100) * (h - padY * 2);
        return (
          <g key={v}>
            <line
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              strokeDasharray={v === 70 ? '4 3' : undefined}
              className={v === 70 ? 'stroke-amber-400' : 'stroke-slate-200 dark:stroke-slate-700'}
              strokeWidth={1}
            />
            <text x={4} y={y + 3} className="fill-slate-400 text-[9px] font-mono">
              {v}%
            </text>
          </g>
        );
      })}
      {areaD && <path d={areaD} fill="rgba(13, 148, 136, 0.14)" />}
      {coords.length > 1 && (
        <path d={pathD} fill="none" stroke="#0d9488" strokeWidth={2.5} strokeLinejoin="round" />
      )}
      {coords.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r={4.5} fill="#0d9488" stroke="#fff" strokeWidth={1.5} />
          <text x={c.x} y={c.y - 9} textAnchor="middle" className="fill-navy-900 dark:fill-slate-100 text-[9px] font-bold font-mono">
            {c.score}%
          </text>
          <text x={c.x} y={h - 6} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function EOQCostChart({
  annualDemand,
  orderCost,
  holdingCost,
}: {
  annualDemand: number;
  orderCost: number;
  holdingCost: number;
}) {
  const safeH = Math.max(0.1, holdingCost);
  const eoq = Math.max(10, Math.sqrt((2 * Math.max(1, annualDemand) * Math.max(1, orderCost)) / safeH));
  const maxQ = eoq * 2.2;
  const pts = 18;
  const w = 440;
  const h = 190;
  const padL = 48;
  const padB = 28;
  const padT = 18;
  const padR = 16;

  const samples = Array.from({ length: pts }, (_, i) => {
    const q = Math.max(maxQ * 0.15, (maxQ * (i + 1)) / pts);
    const ordering = (annualDemand / q) * orderCost;
    const holding = (q / 2) * safeH;
    return { q, ordering, holding, total: ordering + holding };
  });

  const maxCost = Math.max(...samples.map((s) => s.total)) * 1.05 || 100;
  const xPos = (q: number) => padL + (q / maxQ) * (w - padL - padR);
  const yPos = (c: number) => h - padB - (c / maxCost) * (h - padT - padB);

  const line = (key: 'ordering' | 'holding' | 'total') =>
    samples.map((s, i) => `${i === 0 ? 'M' : 'L'} ${xPos(s.q).toFixed(1)} ${yPos(s[key]).toFixed(1)}`).join(' ');

  const eoqCost = (annualDemand / eoq) * orderCost + (eoq / 2) * safeH;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto">
      <line x1={padL} y1={padT} x2={padL} y2={h - padB} className="stroke-slate-300 dark:stroke-slate-600" />
      <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} className="stroke-slate-300 dark:stroke-slate-600" />
      <path d={line('total')} fill="none" stroke="#0b192e" strokeWidth={2.5} className="dark:stroke-white" />
      <path d={line('ordering')} fill="none" stroke="#ea580c" strokeWidth={2} strokeDasharray="4 2" />
      <path d={line('holding')} fill="none" stroke="#0d9488" strokeWidth={2} />
      <line
        x1={xPos(eoq)}
        y1={yPos(eoqCost)}
        x2={xPos(eoq)}
        y2={h - padB}
        stroke="#0d9488"
        strokeDasharray="3 3"
      />
      <circle cx={xPos(eoq)} cy={yPos(eoqCost)} r={5} fill="#ea580c" stroke="#fff" strokeWidth={1.5} />
      <text x={xPos(eoq)} y={Math.max(12, yPos(eoqCost) - 9)} textAnchor="middle" className="fill-signal-600 text-[10px] font-bold font-mono">
        EOQ ≈ {Math.round(eoq)}
      </text>
      <text x={w - padR} y={h - 6} textAnchor="end" className="fill-slate-500 text-[9px]">
        Cỡ lô đặt (Q)
      </text>
      <g transform={`translate(${padL + 8}, ${padT})`} className="text-[9px] font-semibold">
        <line x1={0} y1={4} x2={14} y2={4} stroke="#0b192e" strokeWidth={2} className="dark:stroke-white" />
        <text x={18} y={7} className="fill-slate-600 dark:fill-slate-300">Tổng chi phí</text>
        <line x1={82} y1={4} x2={96} y2={4} stroke="#ea580c" strokeWidth={2} strokeDasharray="4 2" />
        <text x={100} y={7} className="fill-slate-600 dark:fill-slate-300">Đặt hàng</text>
        <line x1={154} y1={4} x2={168} y2={4} stroke="#0d9488" strokeWidth={2} />
        <text x={172} y={7} className="fill-slate-600 dark:fill-slate-300">Lưu kho</text>
      </g>
    </svg>
  );
}

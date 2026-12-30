'use client';

import React, { useState } from 'react';
import { Compass, Workflow } from 'lucide-react';
import type { SimulationScenario, SimulationState } from '@/lib/simulation-types';
import { LogisticsWorldMap } from './LogisticsWorldMap';
import { ProcessMapCanvas } from './ProcessMapCanvas';
import { cn } from '@/lib/utils';

export function SimulationVisualStage({
  scenario,
  state,
  onStateChange,
  returnPath,
  onJumpToSection,
  hideInlineIncidentPanel = true,
  swimlaneHeightClass = 'h-[470px]',
}: {
  scenario: SimulationScenario;
  state: SimulationState;
  onStateChange: (next: SimulationState) => void;
  returnPath: string;
  onJumpToSection?: (sectionName: string) => void;
  hideInlineIncidentPanel?: boolean;
  swimlaneHeightClass?: string;
}) {
  const [view, setView] = useState<'WORLD' | 'SWIMLANE'>('WORLD');

  return (
    <div className="space-y-3">
      {/* Unified 2-Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[#dce2ea] bg-white p-1 dark:border-slate-700 dark:bg-[#0c1726]">
          <button
            type="button"
            onClick={() => setView('WORLD')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
              view === 'WORLD'
                ? 'bg-petrol-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-navy-900 dark:text-slate-300'
            )}
          >
            <Compass className="h-3.5 w-3.5" />
            Bản đồ Hiện trường Thực tế
          </button>
          <button
            type="button"
            onClick={() => setView('SWIMLANE')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition',
              view === 'SWIMLANE'
                ? 'bg-[#0a1628] text-petrol-300 shadow-xs'
                : 'text-slate-600 hover:text-navy-900 dark:text-slate-300'
            )}
          >
            <Workflow className="h-3.5 w-3.5" />
            Sơ đồ Phòng ban (Swimlane)
          </button>
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {view === 'WORLD'
            ? 'Góc nhìn trực quan cho người học — Kho, Xe, Cảng, Hải quan, Tàu'
            : 'Góc nhìn kỹ thuật 3 luồng (Hàng hóa · Chứng từ · Dòng tiền)'}
        </span>
      </div>

      {view === 'WORLD' ? (
        <LogisticsWorldMap
          scenario={scenario}
          state={state}
          onStateChange={onStateChange}
          returnPath={returnPath}
          onJumpToSection={onJumpToSection}
        />
      ) : (
        <ProcessMapCanvas
          scenario={scenario}
          state={state}
          onStateChange={onStateChange}
          returnPath={returnPath}
          heightClass={swimlaneHeightClass}
          hideInlineIncidentPanel={hideInlineIncidentPanel}
        />
      )}
    </div>
  );
}

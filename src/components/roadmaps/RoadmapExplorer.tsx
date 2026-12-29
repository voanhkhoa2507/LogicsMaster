'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { selectUserRoadmap } from '@/lib/client-store';
import {
  Ship,
  Compass,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Clock,
  Layers,
} from 'lucide-react';

interface RoadmapSummary {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  category: string;
  descriptionVi: string;
  targetRoles: string[];
  estimatedWeeks: number;
  stageCount: number;
}

export function RoadmapExplorer({
  roadmaps,
  selectedSlug,
  loggedIn,
}: {
  roadmaps: RoadmapSummary[];
  selectedSlug: string | null;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const { user, patchProfileLocal } = useAuth();
  const [filter, setFilter] = useState<'ALL' | 'CORE' | 'SPECIALIZED'>('ALL');
  const [activeSlug, setActiveSlug] = useState<string | null>(selectedSlug);
  const [showWizard, setShowWizard] = useState(false);
  const [goalType, setGoalType] = useState('forwarding');
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const filtered = roadmaps.filter((r) => (filter === 'ALL' ? true : r.category === filter));

  const recommendedSlug =
    goalType === 'forwarding'
      ? 'freight-forwarding'
      : goalType === 'customs'
        ? 'import-export'
        : goalType === 'warehouse'
          ? 'warehouse-management'
          : goalType === 'air'
            ? 'air-freight'
            : goalType === 'transport'
              ? 'transportation-distribution'
              : 'supply-chain-planning';

  async function selectRoadmap(slug: string) {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setSavingSlug(slug);
    setMessage('');
    try {
      await selectUserRoadmap(user.id, slug);
      patchProfileLocal({ selectedRoadmapSlug: slug });
      setActiveSlug(slug);
      setMessage('Đã cập nhật lộ trình nghề nghiệp trọng tâm trên Dashboard!');
    } finally {
      setSavingSlug(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="badge bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 mb-2">
            Level 0 → Level 6 Career Pathways
          </span>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Hệ thống Lộ trình Nghề nghiệp Logistics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            8 lộ trình cốt lõi đầy đủ 7 cấp độ (L0–L6) &amp; 11 lộ trình chuyên sâu mở rộng.
          </p>
        </div>

        <button onClick={() => setShowWizard(!showWizard)} className="btn-primary shrink-0">
          <Compass className="h-4 w-4" />
          Gợi ý hướng học phù hợp
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-700/50 dark:bg-emerald-900/20 dark:text-emerald-300">
          ✓ {message}
        </div>
      )}

      {/* Career Recommender Wizard */}
      {showWizard && (
        <div className="card-surface p-5 border-teal-500/50 bg-teal-50/40 dark:bg-teal-900/15 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-teal-600" />
            Trợ lý Chọn Lộ trình Nghề nghiệp
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Bạn muốn tập trung làm công việc nào trong doanh nghiệp Logistics / Chuỗi cung ứng?
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {[
              { id: 'forwarding', label: 'Báo giá, Booking, chăm sóc khách hàng quốc tế (Freight Forwarding)' },
              { id: 'customs', label: 'Chứng từ XNK, L/C, Mã HS & Thông quan Hải quan' },
              { id: 'warehouse', label: 'Quản lý kho bãi, tồn kho, FIFO/FEFO & WMS' },
              { id: 'air', label: 'Hàng không, biểu cước TACT, AWB & hàng khẩn cấp' },
              { id: 'transport', label: 'Điều phối đội xe, lập tuyến đường, TMS & OTIF' },
              { id: 'scm', label: 'Dự báo nhu cầu, S&OP, Thu mua & Quản trị SCM cấp cao' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setGoalType(opt.id)}
                className={`rounded-lg border p-3 text-left text-xs font-medium transition ${
                  goalType === opt.id
                    ? 'border-teal-600 bg-white text-teal-800 shadow-sm dark:bg-navy-900 dark:text-teal-300'
                    : 'border-slate-200 bg-white/70 text-slate-700 hover:border-teal-400 dark:border-[#233951] dark:bg-[#0b192e] dark:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="text-xs text-slate-700 dark:text-slate-200">
              Đề xuất tốt nhất: <strong className="text-teal-700 dark:text-teal-300">{roadmaps.find((r) => r.slug === recommendedSlug)?.titleVi}</strong>
            </span>
            <button onClick={() => selectRoadmap(recommendedSlug)} className="btn-navy py-1.5 text-xs">
              Chọn làm Lộ trình chính
            </button>
            <Link href={`/roadmaps/${recommendedSlug}`} className="text-xs font-semibold text-teal-700 hover:underline">
              Xem sơ đồ chi tiết →
            </Link>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ALL', label: `Tất cả (${roadmaps.length})` },
          { id: 'CORE', label: `Cốt lõi (${roadmaps.filter((r) => r.category === 'CORE').length})` },
          { id: 'SPECIALIZED', label: `Chuyên sâu mở rộng (${roadmaps.filter((r) => r.category === 'SPECIALIZED').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as 'ALL' | 'CORE' | 'SPECIALIZED')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition border ${
              filter === tab.id
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-teal-600 dark:border-teal-600'
                : 'bg-white text-slate-700 border-slate-200 hover:border-teal-400 dark:bg-[#0b192e] dark:text-slate-200 dark:border-[#233951]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => {
          const isSelected = activeSlug === r.slug;
          return (
            <div
              key={r.id}
              className={`card-surface p-5 flex flex-col justify-between transition ${
                isSelected ? 'ring-2 ring-teal-500 border-teal-500' : 'hover:border-teal-400/70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-teal-300 dark:bg-teal-600/20">
                    <Ship className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isSelected && (
                      <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> Đang theo
                      </span>
                    )}
                    <span className={`badge ${r.category === 'CORE' ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300' : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'}`}>
                      {r.category === 'CORE' ? 'CORE' : 'MỞ RỘNG'}
                    </span>
                  </div>
                </div>

                <h2 className="text-base font-bold text-navy-900 dark:text-white">{r.titleVi}</h2>
                <p className="text-[11px] font-medium text-teal-700 dark:text-teal-400 mb-2">{r.titleEn}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  {r.descriptionVi}
                </p>

                <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                  <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {r.stageCount} chặng</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> ~{r.estimatedWeeks} tuần</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {r.targetRoles.slice(0, 3).map((role) => (
                    <span key={role} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center gap-2">
                <Link href={`/roadmaps/${r.slug}`} className="btn-primary flex-1 py-2 text-xs">
                  Mở sơ đồ L0–L6 <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {!isSelected && (
                  <button
                    onClick={() => selectRoadmap(r.slug)}
                    disabled={savingSlug === r.slug}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    {savingSlug === r.slug ? '...' : 'Chọn'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

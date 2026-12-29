'use client';

import React from 'react';
import Link from 'next/link';
import { Briefcase, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { STATIC_CASES } from '@/lib/curriculum';

export default function CasesPage() {
  const { navUser, caseAttempts } = useAuth();

  const bestScores = new Map<string, number>();
  for (const a of caseAttempts) {
    const prev = bestScores.get(a.caseStudyId);
    if (prev === undefined || a.autoScore > prev) bestScores.set(a.caseStudyId, a.autoScore);
  }

  return (
    <AppShell user={navUser} pageTitle="Thư viện Case Study Thực tế">
      <div className="space-y-6">
        <div className="page-header-editorial border-l-amber-500">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-600">
            Decision-Based Branching Simulator · Beginner · Intermediate · Advanced
          </span>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white mt-0.5">
            Thư viện Tình huống Phân nhánh (Case Studies)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
            Mỗi quyết định xử lý sự cố lập tức thay đổi nhánh sơ đồ quy trình, ETD/ETA, chi phí phát sinh, tuân thủ L/C và mức độ rủi ro. Công khai trọng số Rubric trước khi làm bài.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STATIC_CASES.map((cs) => {
            const best = bestScores.get(cs.id);
            const lvlClass =
              cs.level === 'BEGINNER'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : cs.level === 'INTERMEDIATE'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200';
            return (
              <Link
                key={cs.id}
                href={`/cases/${cs.slug}`}
                className="card-surface p-5 hover:border-signal-500/70 hover:shadow-elevated transition flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[11px] font-bold text-slate-500">{cs.code}</span>
                    <span className={`badge border ${lvlClass}`}>{cs.level}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="badge bg-navy-50 text-navy-800 dark:bg-navy-800 dark:text-teal-300">{cs.domain}</span>
                    {best !== undefined && (
                      <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> {best}đ
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-bold text-navy-900 dark:text-white group-hover:text-signal-600 transition">
                    {cs.titleVi}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-3">
                    {cs.contextVi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {cs.estimatedMinutes}m · +{cs.xpReward} XP
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-signal-600">
                    <Briefcase className="h-3.5 w-3.5" /> Phân tích <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

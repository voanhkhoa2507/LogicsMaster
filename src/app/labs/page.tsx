'use client';

import React from 'react';
import Link from 'next/link';
import { FlaskConical, Clock, CheckCircle2, ArrowRight, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { STATIC_LABS } from '@/lib/curriculum';

export default function LabsPage() {
  const { navUser, labSubmissions } = useAuth();

  const bestScores = new Map<string, { score: number; passed: boolean }>();
  for (const s of labSubmissions) {
    const prev = bestScores.get(s.labId);
    if (!prev || s.score > prev.score) {
      bestScores.set(s.labId, { score: s.score, passed: s.passed });
    }
  }

  return (
    <AppShell user={navUser} pageTitle="Kho Phòng Lab Thực hành Nghiệp vụ (9 Labs)">
      <div className="space-y-6">
        <div className="page-header-editorial flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-petrol-600">
              Interactive Swimlane Process Simulation · 9 Operational Labs
            </span>
            <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white mt-0.5">
              Kho Phòng Lab Mô phỏng Nghiệp vụ Logistics
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Mỗi Lab sở hữu bản đồ Swimlane tương tác 3 luồng (Hàng hóa · Chứng từ · Dòng tiền), chế độ chạy từng bước, kích hoạt sự cố bất ngờ, hướng dẫn từng trường dữ liệu và chấm điểm State-Diff tự động.
            </p>
          </div>
          <Link href="/labs/enterprise-3pl-capstone-lab" className="btn-navy text-xs shrink-0">
            Mở 3PL Control Tower (LAB-CAP-01) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STATIC_LABS.map((lab) => {
            const best = bestScores.get(lab.id);
            const dots = lab.difficulty === 'BEGINNER' ? 1 : lab.difficulty === 'INTERMEDIATE' ? 2 : 3;
            return (
              <Link
                key={lab.id}
                href={`/labs/${lab.slug}`}
                className="card-surface p-5 hover:border-teal-500 hover:shadow-elevated transition flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                      {lab.code}
                    </span>
                    <div className="flex items-center gap-1" title={`Độ khó: ${lab.difficulty}`}>
                      {[1, 2, 3].map((d) => (
                        <span
                          key={d}
                          className={`h-2 w-2 rounded-full ${d <= dots ? 'bg-teal-500' : 'bg-slate-200 dark:bg-navy-700'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="badge bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300">
                      {lab.domain}
                    </span>
                    {lab.labType === 'CUSTOMS' && (
                      <span className="badge bg-amber-50 text-amber-700 border border-amber-200">
                        <ShieldAlert className="h-3 w-3" /> Mô phỏng
                      </span>
                    )}
                    {best?.passed && (
                      <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" /> {best.score}%
                      </span>
                    )}
                  </div>

                  <h2 className="text-sm font-bold text-navy-900 dark:text-white group-hover:text-teal-600 transition">
                    {lab.titleVi}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-3">
                    {lab.summaryVi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-slate-500 font-mono">
                    <Clock className="h-3.5 w-3.5" /> {lab.estimatedMinutes}m · +{lab.xpReward} XP
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400">
                    <FlaskConical className="h-3.5 w-3.5" /> Mở Lab <ArrowRight className="h-3.5 w-3.5" />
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

'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { safeJsonParse } from '@/lib/utils';

export function CourseDetailView({ slug }: { slug: string }) {
  const { navUser, lessonProgress, allCourses } = useAuth();
  const course = allCourses.find((c) => c.slug === slug);

  if (!course) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy khóa học">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy khóa học. <Link href="/courses" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  const completedSet = new Set(
    lessonProgress.filter((p) => p.status === 'COMPLETED').map((p) => p.lessonId)
  );

  return (
    <AppShell user={navUser} pageTitle={course.titleVi}>
      <div className="space-y-6">
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Thư viện Giáo trình
        </Link>

        <div className="page-header-editorial">
          <div className="flex flex-wrap gap-1.5 mb-2">
            <span className="status-pill bg-petrol-50 border-petrol-200 text-petrol-800 dark:bg-petrol-950/40 dark:text-petrol-300">{course.domain}</span>
            <span className="status-pill bg-[#eff2f5] border-[#dce2ea] text-slate-700 dark:bg-slate-800 dark:text-slate-300">{course.level}</span>
            {safeJsonParse<string[]>(course.certTagsJson, []).map((t) => (
              <span key={t} className="status-pill bg-amber-50 border-amber-200 text-amber-800 font-mono">{t}</span>
            ))}
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{course.titleVi}</h1>
          <p className="text-sm text-petrol-700 dark:text-petrol-300 mt-0.5">{course.titleEn}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-3xl">{course.summaryVi}</p>
        </div>

        <div className="space-y-4">
          {course.chapters.map((ch) => (
            <div key={ch.id} className="card-surface overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-[#1e314b] dark:bg-[#0f223b]">
                <div className="font-mono text-[11px] font-bold text-teal-600 dark:text-teal-400">{ch.code}</div>
                <h2 className="text-base font-bold text-navy-900 dark:text-white">{ch.titleVi}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{ch.descriptionVi}</p>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                {ch.lessons.map((l) => {
                  const isDone = completedSet.has(l.id);
                  return (
                    <Link
                      key={l.id}
                      href={`/lessons/${l.slug}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-teal-50/40 dark:hover:bg-[#11233c] transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isDone ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <BookOpen className="h-5 w-5 text-teal-600 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-navy-900 dark:text-white truncate">{l.titleVi}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {l.blueprintCode} · {l.titleEn}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-xs">
                        <span className="hidden sm:inline-flex items-center gap-1 font-mono text-slate-500">
                          <Clock className="h-3.5 w-3.5" /> {l.estimatedMinutes}m
                        </span>
                        <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                          +{l.xpReward} XP
                        </span>
                        <ArrowRight className="h-4 w-4 text-teal-600" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  FlaskConical,
  Briefcase,
  ClipboardCheck,
  Award,
  CheckCircle2,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/context/AuthContext';
import { ROADMAP_BY_SLUG, STATIC_LESSONS, STATIC_LABS, STATIC_CASES } from '@/lib/curriculum';
import { safeJsonParse } from '@/lib/utils';

const lessonMap = new Map(STATIC_LESSONS.map((l) => [l.slug, l.titleVi]));
const labMap = new Map(STATIC_LABS.map((l) => [l.slug, `${l.code} · ${l.titleVi}`]));
const caseMap = new Map(STATIC_CASES.map((c) => [c.slug, `${c.code} · ${c.titleVi}`]));

export function RoadmapDetailView({ slug }: { slug: string }) {
  const { user, navUser } = useAuth();
  const roadmap = ROADMAP_BY_SLUG.get(slug);
  if (!roadmap) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy lộ trình">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy lộ trình. <Link href="/roadmaps" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  const userXp = user?.xp ?? 0;

  return (
    <AppShell user={navUser} pageTitle={roadmap.titleVi}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/roadmaps" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại danh sách 19 lộ trình
          </Link>
          <span className="badge bg-navy-900 text-teal-300 font-mono">
            XP hiện tại của bạn: {userXp} XP
          </span>
        </div>

        <div className="page-header-editorial">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-petrol-600">
            {roadmap.category === 'CORE' ? 'LỘ TRÌNH CỐT LÕI (L0–L6)' : 'LỘ TRÌNH CHUYÊN SÂU MỞ RỘNG'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 dark:text-white mt-0.5">{roadmap.titleVi}</h1>
          <p className="text-sm text-petrol-700 dark:text-petrol-300 font-medium mt-0.5">{roadmap.titleEn}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-3xl">{roadmap.descriptionVi}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {safeJsonParse<string[]>(roadmap.targetRolesJson, []).map((role) => (
              <span key={role} className="status-pill bg-[#eff2f5] border-[#dce2ea] text-navy-800 dark:bg-[#112035] dark:border-slate-700 dark:text-slate-200">
                {role}
              </span>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 overflow-x-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Sơ đồ Hành lang Vận tải Tiến trình (Multimodal Supply Chain Transit Spine)
          </div>
          <div className="min-w-[680px] flex items-center justify-between gap-2">
            {roadmap.stages.map((st, idx) => {
              const unlocked = userXp >= st.unlockMinXp;
              return (
                <div key={st.id} className="flex items-center flex-1">
                  <a
                    href={`#stage-${st.level}`}
                    className={`flex-1 rounded-xl border-2 p-2.5 text-center transition ${
                      unlocked
                        ? 'border-teal-500 bg-teal-50/70 text-navy-900 dark:bg-teal-900/25 dark:text-white'
                        : 'border-slate-300 border-dashed bg-slate-50 text-slate-500 dark:border-slate-600 dark:bg-navy-900/40'
                    }`}
                  >
                    <div className={`mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold ${unlocked ? 'bg-teal-600 text-white' : 'bg-slate-300 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                      {st.code}
                    </div>
                    <div className="text-[11px] font-bold leading-tight">{st.nodeLabelVi}</div>
                  </a>
                  {idx < roadmap.stages.length - 1 && (
                    <div className={`h-1 w-5 shrink-0 ${unlocked ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-700'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {roadmap.stages.map((st) => {
            const unlocked = userXp >= st.unlockMinXp;
            const knowledge = safeJsonParse<string[]>(st.requiredKnowledgeJson, []);
            const skills = safeJsonParse<string[]>(st.targetSkillsJson, []);
            const lessons = safeJsonParse<string[]>(st.lessonSlugsJson, []);
            const exercises = safeJsonParse<string[]>(st.exercisesJson, []);
            const labs = safeJsonParse<string[]>(st.labSlugsJson, []);
            const cases = safeJsonParse<string[]>(st.caseSlugsJson, []);
            const certs = safeJsonParse<string[]>(st.certSlugsJson, []);

            return (
              <section
                id={`stage-${st.level}`}
                key={st.id}
                className={`card-surface p-5 border-l-4 ${
                  unlocked ? 'border-l-teal-500' : 'border-l-slate-300 dark:border-l-slate-600'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${unlocked ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-navy-800 dark:text-slate-300'}`}>
                        Level {st.level} · {st.nodeLabelVi}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${unlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                        {unlocked ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        {unlocked ? 'Đủ điều kiện khuyến nghị' : `Khuyến nghị ${st.unlockMinXp} XP`}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-navy-900 dark:text-white">{st.titleVi}</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{st.descriptionVi}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 mt-4">
                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]/60">
                    <div className="text-[11px] font-bold uppercase text-navy-800 dark:text-slate-200 mb-2">Kiến thức phải học</div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {knowledge.map((k) => (
                        <li key={k} className="flex items-start gap-1.5">
                          <span className="text-teal-600 mt-0.5">•</span> <span>{k}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]/60">
                    <div className="text-[11px] font-bold uppercase text-navy-800 dark:text-slate-200 mb-2">Kỹ năng cần đạt</div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      {skills.map((k) => (
                        <li key={k} className="flex items-start gap-1.5">
                          <span className="text-signal-600 mt-0.5">✓</span> <span>{k}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]/60">
                    <div className="text-[11px] font-bold uppercase text-navy-800 dark:text-slate-200 mb-2">Bài tập &amp; Mở khóa</div>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 mb-2">
                      {exercises.map((e) => (
                        <li key={e}>▸ {e}</li>
                      ))}
                    </ul>
                    <div className="text-[11px] text-amber-700 dark:text-amber-300 font-medium border-t border-slate-200 dark:border-navy-700 pt-2">
                      {st.unlockCriteriaVi}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex flex-wrap gap-2">
                  {lessons.map((lSlug) => (
                    <Link key={lSlug} href={`/lessons/${lSlug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-blue-700/40 dark:bg-blue-900/20 dark:text-blue-200">
                      <BookOpen className="h-3.5 w-3.5" /> {lessonMap.get(lSlug) || lSlug}
                    </Link>
                  ))}
                  {labs.map((lb) => (
                    <Link key={lb} href={`/labs/${lb}`} className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 dark:border-teal-700/40 dark:bg-teal-900/20 dark:text-teal-200">
                      <FlaskConical className="h-3.5 w-3.5" /> {labMap.get(lb) || lb}
                    </Link>
                  ))}
                  {cases.map((cs) => (
                    <Link key={cs} href={`/cases/${cs}`} className="inline-flex items-center gap-1.5 rounded-lg border border-signal-200 bg-signal-50 px-3 py-1.5 text-xs font-semibold text-signal-800 hover:bg-signal-100 dark:border-signal-700/40 dark:bg-signal-900/20 dark:text-signal-200">
                      <Briefcase className="h-3.5 w-3.5" /> {caseMap.get(cs) || cs}
                    </Link>
                  ))}
                  {st.examSlug && (
                    <Link href={`/exams/${st.examSlug}`} className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-800 hover:bg-purple-100 dark:border-purple-700/40 dark:bg-purple-900/20 dark:text-purple-200">
                      <ClipboardCheck className="h-3.5 w-3.5" /> Bài kiểm tra chặng <ChevronRight className="h-3 w-3" />
                    </Link>
                  )}
                  {certs.map((cert) => (
                    <Link key={cert} href={`/certifications/${cert}`} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-200">
                      <Award className="h-3.5 w-3.5" /> {cert.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

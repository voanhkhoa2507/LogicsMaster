import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  BookOpen,
  FlaskConical,
  ClipboardCheck,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CertificationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, cert] = await Promise.all([
    getCurrentUser(),
    prisma.certification.findUnique({ where: { slug } }),
  ]);
  if (!cert) notFound();

  const modules = safeJsonParse<
    Array<{
      code: string;
      titleVi: string;
      titleEn: string;
      hoursHint: string;
      summaryVi: string;
      relatedLessonSlug?: string;
      relatedLabSlug?: string;
    }>
  >(cert.modulesJson, []);
  const prepRoadmap = safeJsonParse<Array<{ step: number; phase: string; detail: string; duration: string }>>(
    cert.prepRoadmapJson,
    []
  );
  const refs = safeJsonParse<Array<{ title: string; org: string; version: string; url: string }>>(
    cert.referencesJson,
    []
  );

  let readinessPct = 0;
  if (user) {
    const attempts = await prisma.examAttempt.findMany({
      where: { userId: user.id, status: 'SUBMITTED' },
      include: { exam: true },
    });
    const relevant = attempts.filter((a) => a.exam?.certSlug === cert.slug);
    readinessPct =
      relevant.length > 0
        ? Math.round(relevant.reduce((s, a) => s + a.scorePercent, 0) / relevant.length)
        : 0;
  }

  return (
    <AppShell user={user} pageTitle={`${cert.code} · ${cert.titleVi}`}>
      <div className="space-y-6">
        <Link href="/certifications" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Certification Center
        </Link>

        {/* Hero */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-[#0e3f52] p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-teal-500/25 text-teal-200 border border-teal-400/30">
              {cert.code} · {modules.length} Modules
            </span>
            <h1 className="text-2xl font-extrabold">{cert.titleVi}</h1>
            <p className="text-xs text-teal-200">{cert.issuer}</p>
            <p className="text-sm text-slate-200 leading-relaxed">{cert.examFormatVi}</p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-4 text-center min-w-[200px]">
            <div className="text-[11px] uppercase tracking-wider text-teal-200">Mức độ sẵn sàng</div>
            <div className="font-mono text-3xl font-extrabold mt-1">{readinessPct}%</div>
            {cert.relatedExamSlug && (
              <Link href={`/exams/${cert.relatedExamSlug}`} className="btn-primary w-full py-2 text-xs mt-3">
                <ClipboardCheck className="h-4 w-4" /> Thi thử ngay
              </Link>
            )}
          </div>
        </div>

        {/* Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:bg-amber-900/20 dark:border-amber-600/50 dark:text-amber-200">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{cert.verificationNoteVi}</span>
        </div>

        {/* Exam Metadata */}
        <div className="grid sm:grid-cols-3 gap-4 text-xs">
          <div className="card-surface p-4">
            <div className="font-bold text-slate-500 uppercase text-[10px]">Điều kiện dự thi</div>
            <p className="mt-1 text-navy-900 dark:text-white leading-relaxed">{cert.eligibilityVi}</p>
          </div>
          <div className="card-surface p-4">
            <div className="font-bold text-slate-500 uppercase text-[10px]">Tiêu chuẩn đạt</div>
            <p className="mt-1 text-navy-900 dark:text-white leading-relaxed">{cert.passingCriteriaVi}</p>
          </div>
          <div className="card-surface p-4">
            <div className="font-bold text-slate-500 uppercase text-[10px]">Trang chính thức</div>
            <a href={cert.officialUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 font-semibold text-teal-600 hover:underline">
              Truy cập website đơn vị cấp <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Module Breakdown */}
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
            Khung Chương trình {modules.length} Modules
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {modules.map((m) => (
              <div key={m.code} className="card-surface p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-300">{m.code}</span>
                    <span className="text-[10px] text-slate-500">{m.hoursHint}</span>
                  </div>
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white">{m.titleVi}</h3>
                  <div className="text-[11px] text-slate-500 mb-1.5">{m.titleEn}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{m.summaryVi}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#1e314b] flex flex-wrap gap-2">
                  {m.relatedLessonSlug && (
                    <Link href={`/lessons/${m.relatedLessonSlug}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline">
                      <BookOpen className="h-3 w-3" /> Bài học
                    </Link>
                  )}
                  {m.relatedLabSlug && (
                    <Link href={`/labs/${m.relatedLabSlug}`} className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:underline">
                      <FlaskConical className="h-3 w-3" /> Phòng Lab
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Preparation Roadmap & Refs */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 card-surface p-5 space-y-3">
            <h3 className="text-sm font-bold text-navy-900 dark:text-white">Lộ trình Ôn luyện Đề xuất</h3>
            {prepRoadmap.map((s) => (
              <div key={s.step} className="flex gap-3 items-start rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-navy-900 dark:text-white">{s.phase} <span className="font-mono text-teal-600">({s.duration})</span></div>
                  <div className="text-slate-600 dark:text-slate-300">{s.detail}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 card-surface p-5 space-y-3">
            <h3 className="text-sm font-bold text-navy-900 dark:text-white">Nguồn Tham khảo</h3>
            {refs.map((r) => (
              <a key={r.title} href={r.url} target="_blank" rel="noreferrer" className="block rounded-lg border border-slate-200 p-3 hover:border-teal-500 text-xs dark:border-[#233951]">
                <div className="font-bold text-navy-900 dark:text-white">{r.title}</div>
                <div className="text-slate-500 mt-0.5">{r.org} · {r.version}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

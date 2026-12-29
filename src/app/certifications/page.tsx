import Link from 'next/link';
import { Award, ShieldCheck, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { safeJsonParse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function CertificationsPage() {
  const [user, certs] = await Promise.all([
    getCurrentUser(),
    prisma.certification.findMany({ orderBy: { orderIndex: 'asc' } }),
  ]);

  return (
    <AppShell user={user} pageTitle="Trung tâm Chứng chỉ Quốc tế (FIATA · IATA · ASCM · CILT · ICC)">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-[#0e3f52] p-6 text-white">
          <span className="badge bg-amber-400/20 text-amber-200 border border-amber-400/30 mb-2">
            Certification Prep Center
          </span>
          <h1 className="text-2xl font-extrabold">Trung tâm Chứng chỉ Nghề nghiệp Quốc tế</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            Trọng tâm là <strong>FIATA Diploma in Freight Forwarding (15 modules)</strong> &amp; <strong>FIATA Higher Diploma in SCM (8 modules)</strong>, mở rộng sang IATA Cargo, ASCM (CSCP, CPIM, CLTD), CILT và ICC Incoterms® 2020.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:bg-amber-900/20 dark:border-amber-600/50 dark:text-amber-200">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            <strong>Tuyên bố minh bạch bắt buộc:</strong> LogiMaster là hệ thống đào tạo và luyện tập độc lập — <strong>KHÔNG cấp văn bằng FIATA, IATA, ASCM, CILT hoặc ICC chính thức</strong>. Mọi bài thi thử đều phân biệt rõ cấu trúc đã xác minh và đề luyện tập do nền tảng tự biên soạn.
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {certs.map((c) => {
            const modules = safeJsonParse<Array<{ code: string }>>(c.modulesJson, []);
            return (
              <Link
                key={c.id}
                href={`/certifications/${c.slug}`}
                className="card-surface p-5 hover:border-teal-500 hover:shadow-elevated transition flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-navy-900 text-teal-300">
                      {c.code}
                    </span>
                    <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> {modules.length} Modules
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-navy-900 dark:text-white group-hover:text-teal-600 transition">
                    {c.titleVi}
                  </h2>
                  <div className="text-xs text-teal-700 dark:text-teal-400 mt-0.5">{c.issuer}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed line-clamp-2">
                    {c.examFormatVi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between text-xs">
                  <span className="text-slate-500 flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" />
                    {c.durationMinutes ? `${c.durationMinutes}m` : 'Theo hiệp hội'}
                    {c.totalQuestions ? ` · ${c.totalQuestions} câu` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-teal-600">
                    <Award className="h-3.5 w-3.5" /> Xem chi tiết &amp; Luyện thi <ArrowRight className="h-3.5 w-3.5" />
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

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ShieldCheck, Clock, Award, FileQuestion } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { ExamLaunchButtons } from '@/components/exams/ExamLaunchButtons';

export const dynamic = 'force-dynamic';

export default async function ExamBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, exam] = await Promise.all([
    getCurrentUser(),
    prisma.exam.findUnique({
      where: { slug },
      include: { _count: { select: { questions: true } } },
    }),
  ]);
  if (!exam) notFound();

  let activeAttemptId: string | null = null;
  let usedAttempts = 0;
  if (user) {
    const [active, count] = await Promise.all([
      prisma.examAttempt.findFirst({
        where: { userId: user.id, examId: exam.id, status: 'IN_PROGRESS', expiresAt: { gt: new Date() } },
      }),
      prisma.examAttempt.count({ where: { userId: user.id, examId: exam.id } }),
    ]);
    activeAttemptId = active?.id || null;
    usedAttempts = count;
  }

  return (
    <AppShell user={user} pageTitle={exam.titleVi}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/exams" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Trung tâm Thi thử
        </Link>

        <div className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-navy-900 text-teal-300">{exam.examType}</span>
            <span className="badge bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300">{exam.domain}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">{exam.titleVi}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{exam.descriptionVi}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c] text-center">
              <FileQuestion className="h-4 w-4 mx-auto text-teal-600 mb-1" />
              <div className="font-mono text-lg font-extrabold">{exam._count.questions}</div>
              <div className="text-[10px] text-slate-500">Số câu hỏi</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c] text-center">
              <Clock className="h-4 w-4 mx-auto text-signal-600 mb-1" />
              <div className="font-mono text-lg font-extrabold">{exam.timeLimitMinutes}m</div>
              <div className="text-[10px] text-slate-500">Giới hạn thời gian</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c] text-center">
              <Award className="h-4 w-4 mx-auto text-emerald-600 mb-1" />
              <div className="font-mono text-lg font-extrabold">{exam.passingPercent}%</div>
              <div className="text-[10px] text-slate-500">Ngưỡng đạt</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-[#11233c] text-center">
              <div className="text-xs font-bold text-navy-700 dark:text-teal-300 mb-1">Lượt thi</div>
              <div className="font-mono text-lg font-extrabold">{usedAttempts}/{exam.maxAttempts}</div>
              <div className="text-[10px] text-slate-500">+{exam.xpReward} XP khi đạt</div>
            </div>
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:bg-amber-900/20 dark:border-amber-700/50 dark:text-amber-200 flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{exam.disclaimerVi}</span>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-[#081529] p-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
            <div className="font-bold text-navy-900 dark:text-white mb-1">Quy chế phòng thi mô phỏng (Simulation Mode):</div>
            <div>• Tự động lưu liên tục vào trình duyệt và máy chủ — tải lại trang không mất bài.</div>
            <div>• Cảnh báo khi còn dưới 5 phút và tự động nộp bài khi đồng hồ về 00:00.</div>
            <div>• Không hiển thị đáp án, gợi ý và <strong>tạm khóa Trợ lý AI</strong> cho đến khi nộp bài.</div>
          </div>

          <div className="pt-2">
            <ExamLaunchButtons slug={exam.slug} loggedIn={Boolean(user)} activeAttemptId={activeAttemptId} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

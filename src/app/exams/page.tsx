import Link from 'next/link';
import { ClipboardCheck, Clock, ArrowRight, CheckCircle2, XCircle, PlayCircle } from 'lucide-react';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { CustomPracticeBuilder } from '@/components/exams/CustomPracticeBuilder';
import { formatDateVi } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function ExamsPage() {
  const [user, exams, totalQuestions] = await Promise.all([
    getCurrentUser(),
    prisma.exam.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { questions: true } } },
    }),
    prisma.question.count(),
  ]);

  const attempts = user
    ? await prisma.examAttempt.findMany({
        where: { userId: user.id },
        include: { exam: true },
        orderBy: { startedAt: 'desc' },
        take: 20,
      })
    : [];

  return (
    <AppShell user={user} pageTitle="Trung tâm Thi thử & Ngân hàng Câu hỏi">
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-[#0e3f52] p-6 text-white">
          <span className="badge bg-teal-500/20 text-teal-300 border border-teal-400/30 mb-2">
            Exam Simulation Engine · {totalQuestions} câu hỏi song ngữ (10 định dạng)
          </span>
          <h1 className="text-2xl font-extrabold">Trung tâm Thi thử (Exam Center)</h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            Hỗ trợ đầy đủ Multiple Choice, Multi-select, True/False, Matching, Process Sequencing, Fill-in-Blank, Calculation, Document Analysis, Scenario Case và Short Answer. Chế độ thi thật tự động lưu bài, khóa trợ lý AI và tự động nộp khi hết giờ!
          </p>
        </div>

        {/* Custom Practice Builder */}
        <CustomPracticeBuilder loggedIn={Boolean(user)} />

        {/* Curated Exam Cards */}
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
            Đề thi Tổng hợp &amp; Mô phỏng ({exams.length})
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((ex) => (
              <Link
                key={ex.id}
                href={`/exams/${ex.slug}`}
                className="card-surface p-5 hover:border-teal-500 hover:shadow-elevated transition flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                      {ex.examType}
                    </span>
                    <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                      Đạt ≥{ex.passingPercent}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white group-hover:text-teal-600 transition">
                    {ex.titleVi}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-3">
                    {ex.descriptionVi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {ex.timeLimitMinutes}m · {ex._count.questions} câu
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-teal-600">
                    <ClipboardCheck className="h-3.5 w-3.5" /> Vào thi <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Attempt History */}
        {user && (
          <div className="card-surface overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#1e314b]">
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">Lịch sử Thi &amp; Luyện tập của bạn</h2>
            </div>
            {attempts.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">Bạn chưa có lượt thi nào. Chọn một đề ở trên để bắt đầu!</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-[#0f223b] text-slate-500">
                    <tr>
                      <th className="p-3">Đề thi</th>
                      <th className="p-3">Chế độ</th>
                      <th className="p-3">Ngày thi</th>
                      <th className="p-3">Điểm số</th>
                      <th className="p-3">Trạng thái</th>
                      <th className="p-3 text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                    {attempts.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 font-semibold text-navy-900 dark:text-white">
                          {a.exam?.titleVi || a.customTitle || 'Phiên luyện'}
                        </td>
                        <td className="p-3 font-mono text-[11px]">{a.mode}</td>
                        <td className="p-3 text-slate-500">{formatDateVi(a.startedAt)}</td>
                        <td className="p-3 font-mono font-bold">
                          {a.status === 'SUBMITTED' ? `${a.scorePercent}% (${a.earnedPoints}/${a.totalPoints})` : '—'}
                        </td>
                        <td className="p-3">
                          {a.status === 'IN_PROGRESS' ? (
                            <span className="badge bg-amber-100 text-amber-800">Đang làm dở</span>
                          ) : a.passed ? (
                            <span className="badge bg-emerald-100 text-emerald-800"><CheckCircle2 className="h-3 w-3" /> Đạt</span>
                          ) : (
                            <span className="badge bg-rose-100 text-rose-800"><XCircle className="h-3 w-3" /> Chưa đạt</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          {a.status === 'IN_PROGRESS' ? (
                            <Link href={`/exams/attempts/${a.id}/take`} className="inline-flex items-center gap-1 font-semibold text-signal-600 hover:underline">
                              <PlayCircle className="h-3.5 w-3.5" /> Tiếp tục
                            </Link>
                          ) : (
                            <Link href={`/exams/attempts/${a.id}`} className="font-semibold text-teal-600 hover:underline">
                              Xem chi tiết →
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}
